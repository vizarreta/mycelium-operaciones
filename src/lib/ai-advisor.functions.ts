import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  description: z.string().trim().min(5).max(2000),
  kind: z.enum(["pedido", "proveedor"]),
  context: z.object({
    orders: z.array(z.object({ id: z.string(), client: z.string(), sku: z.string(), qty: z.number(), committed: z.string(), scheduled: z.string().nullable(), reserved: z.number().nullable(), status: z.string() })).max(20),
    stock: z.record(z.string(), z.number()).nullable(),
    sources: z.array(z.string()).max(20),
  }),
});

const Recommendation = z.strictObject({
  nextStep: z.string(),
  inventoryImpact: z.string(),
  affected: z.array(z.strictObject({ sku: z.string(), change: z.string() })),
  risk: z.enum(["bajo", "medio", "alto"]),
  uncertainties: z.array(z.string()),
});
export type AdvisorResult = { ok: true } & z.infer<typeof Recommendation>;
export type AdvisorResponse =
  | AdvisorResult
  | { ok: false; missingKey?: boolean; error: string };

const DEFAULT_MODEL = "openai/gpt-4.1-mini";
const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions";
const { $schema: _dialect, ...schema } = z.toJSONSchema(Recommendation);

export const adviseOperation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<AdvisorResponse> => {
    const apiKey = process.env["AI_GATEWAY_API_KEY"]?.trim() || process.env["VERCEL_OIDC_TOKEN"]?.trim();
    if (!apiKey) {
      return {
        ok: false,
        missingKey: true,
        error: "Analizar con IA no tiene AI_GATEWAY_API_KEY configurada en el servidor. Puedes continuar con Pregunta a Bolete usando las reglas locales en Inicio o en el detalle de cada pedido.",
      };
    }

    const model = process.env["AI_GATEWAY_MODEL"]?.trim() || DEFAULT_MODEL;
    const instructions = [
      "Eres Bolete, asistente de operaciones de Andina Alimentos (distribuidora ficticia). Responde en español, breve y concreto.",
      "Usa SOLO el contexto JSON dado. No inventes horas de reposición, proveedores, cantidades ni respuestas de clientes que no estén en el texto o el contexto.",
      "No sumes stock de SKUs distintos. Capacidad de un pedido = stock libre del SKU + reserva propia del pedido.",
      "Si falta stock (null) o una fuente, dilo en uncertainties y no afirmes disponibilidad.",
      "nextStep: una acción concreta con responsable (Diego operaciones, Sofía ventas). Nunca digas que algo se envió, entregó o confirmó: son recomendaciones que una persona debe aprobar.",
    ].join(" ");

    try {
      const response = await fetch(GATEWAY_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: instructions },
            {
              role: "user",
              content: `Tipo: ${data.kind === "pedido" ? "pedido o cambio de pedido" : "actualización de proveedor"}\nDescripción del equipo: ${data.description}\nContexto (escenario 28/11/2026 09:00): ${JSON.stringify(data.context)}\nDevuelve JSON.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: "recomendacion", schema, strict: true },
          },
        }),
      });

      if (response.status === 402 || response.status === 403) {
        return { ok: false, error: "No hay créditos o permisos disponibles en Vercel AI Gateway." };
      }
      if (response.status === 429) {
        return { ok: false, error: "Hay demasiadas solicitudes ahora. Inténtalo en un momento." };
      }
      if (!response.ok) {
        return { ok: false, error: "El modelo no pudo responder. Inténtalo de nuevo." };
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const raw = payload.choices?.[0]?.message?.content ?? "";
      const parsed = Recommendation.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        return { ok: false, error: "El modelo devolvió una recomendación incompleta o con un formato inesperado. Vuelve a intentarlo." };
      }
      return { ok: true, ...parsed.data };
    } catch {
      return { ok: false, error: "No se pudo interpretar la respuesta del modelo." };
    }
  });
