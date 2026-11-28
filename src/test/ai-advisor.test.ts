import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adviseOperation } from "@/lib/ai-advisor.functions";

// Vitest runs without the Start RPC transform. Exercise the registered
// validator and server handler in process, with a simulated gateway.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: (parse: (value: unknown) => unknown) => ({
      handler:
        (handle: (args: { data: unknown }) => unknown) =>
        ({ data }: { data: unknown }) =>
          handle({ data: parse(data) }),
    }),
  }),
}));

const data = {
  kind: "pedido" as const,
  description: "Revisar la cantidad disponible.",
  context: { orders: [], stock: null, sources: [] },
};
const recommendation = {
  nextStep: "Diego debe consultar el inventario.",
  inventoryImpact: "Pendiente de validar.",
  affected: [],
  risk: "medio",
  uncertainties: ["Falta Drive."],
};
const fetchGateway = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("AI_GATEWAY_API_KEY", "test-key");
  vi.stubEnv("AI_GATEWAY_MODEL", "");
  vi.stubEnv("VERCEL_OIDC_TOKEN", "");
  vi.stubGlobal("fetch", fetchGateway.mockReset());
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("adviseOperation", () => {
  it("guía hacia Bolete sin credenciales y evita la petición", async () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    expect(await adviseOperation({ data })).toMatchObject({
      ok: false,
      missingKey: true,
      error: expect.stringContaining("Pregunta a Bolete"),
    });
    expect(fetchGateway).not.toHaveBeenCalled();
  });

  it("pide el esquema estricto y devuelve la recomendación validada usando OIDC", async () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "test-token");
    fetchGateway.mockResolvedValue(
      Response.json({ choices: [{ message: { content: JSON.stringify(recommendation) } }] }),
    );
    expect(await adviseOperation({ data })).toEqual({ ok: true, ...recommendation });
    const [url, options] = fetchGateway.mock.calls[0]!;
    expect(url).toBe("https://ai-gateway.vercel.sh/v1/chat/completions");
    expect(options).toMatchObject({
      method: "POST",
      headers: { authorization: "Bearer test-token" },
    });
    expect(JSON.parse(String(options?.body))).toMatchObject({
      model: "openai/gpt-4.1-mini",
      response_format: {
        type: "json_schema",
        json_schema: { strict: true, schema: { additionalProperties: false } },
      },
    });
  });

  it.each([{}, { nextStep: "Consultar inventario" }])(
    "rechaza una recomendación incompleta",
    async (result) => {
      fetchGateway.mockResolvedValue(
        Response.json({ choices: [{ message: { content: JSON.stringify(result) } }] }),
      );
      expect(await adviseOperation({ data })).toMatchObject({
        ok: false,
        error: expect.stringContaining("incompleta"),
      });
    },
  );

  it.each([
    [402, "No hay créditos"],
    [429, "Hay demasiadas solicitudes"],
  ] as const)("maneja HTTP %i en español", async (status, message) => {
    fetchGateway.mockResolvedValue(new Response(null, { status }));
    expect(await adviseOperation({ data })).toMatchObject({
      ok: false,
      error: expect.stringContaining(message),
    });
  });
});
