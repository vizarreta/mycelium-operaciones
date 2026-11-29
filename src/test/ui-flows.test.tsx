import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChangeForm } from "@/components/demo/change-form";
import { P101Flow } from "@/components/demo/p101-flow";
import { approveDraft, confirmChange, p101Progress, saveHandoff, simulateResponse, initialState, type DemoState } from "@/lib/demo/logic";
import { DemoProvider } from "@/lib/demo/store";
import { Route as FuentesRoute } from "@/routes/fuentes";
import { Route as IndexRoute } from "@/routes/index";
import { Route as InicioRoute } from "@/routes/inicio";
import { Route as MemoriaRoute } from "@/routes/memoria";
import { Route as PedidosIdRoute } from "@/routes/pedidos.$id";
import { Route as PedidosIndexRoute } from "@/routes/pedidos.index";
import { Route as RelevoRoute } from "@/routes/relevo";

const KEY = "mycelium-ops-demo-v1";

function seed(state: DemoState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

async function renderRoute(path: string, state: DemoState) {
  seed(state);
  const queryClient = new QueryClient();
  const root = createRootRoute({ component: () => <Outlet /> });
  const testTree = root.addChildren([
    createRoute({ getParentRoute: () => root, path: "/", component: IndexRoute.options.component! }),
    createRoute({ getParentRoute: () => root, path: "/inicio", component: InicioRoute.options.component! }),
    createRoute({ getParentRoute: () => root, path: "/pedidos", component: PedidosIndexRoute.options.component! }),
    createRoute({ getParentRoute: () => root, path: "/pedidos/$id", component: PedidosIdRoute.options.component! }),
    createRoute({ getParentRoute: () => root, path: "/fuentes", component: FuentesRoute.options.component! }),
    createRoute({ getParentRoute: () => root, path: "/memoria", component: MemoriaRoute.options.component! }),
    createRoute({ getParentRoute: () => root, path: "/relevo", component: RelevoRoute.options.component! }),
  ]);
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = createRouter({ routeTree: testTree, history, context: { queryClient } });
  await router.load();
  return render(
    <QueryClientProvider client={queryClient}>
      <DemoProvider>
        <RouterProvider router={router} />
      </DemoProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Flujos de interfaz", () => {
  it("onboarding valida campos vacíos, muestra selector visual de rol y aísla mapa sin fuentes", async () => {
    await renderRoute("/", initialState());
    const nameInput = await screen.findByLabelText("¿Cómo te llamas?");
    fireEvent.change(nameInput, { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(screen.getByText("Escribe tu nombre para continuar.")).toBeInTheDocument();

    fireEvent.change(nameInput, { target: { value: "Diego" } });
    fireEvent.click(screen.getByRole("button", { name: "Ventas" }));
    expect(screen.getByLabelText("¿Cuál es tu rol?")).toHaveValue("Ventas");
    expect(screen.getByText(/El selector de roles solo demuestra la experiencia visual/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    fireEvent.click(screen.getByRole("button", { name: "Continuar con información parcial" }));

    expect(screen.queryByText("Hotel Casa Verde")).not.toBeInTheDocument();
    expect(screen.queryByText(/40 sacos antes de las 11:00/)).not.toBeInTheDocument();
    expect(screen.getAllByText("Sin fuente cargada").length).toBeGreaterThan(0);

    const requestBtns = screen.getAllByRole("button", { name: "Solicitar acceso" });
    fireEvent.click(requestBtns[0]!);
    expect(screen.getByText("Solicitud pendiente")).toBeInTheDocument();
  });

  it("P-101 permite editar el saludo, sincroniza la aprobación y confirma sin duplicar", async () => {
    await renderRoute("/pedidos/P-101", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } });

    fireEvent.click(screen.getByRole("button", { name: "Preparar propuesta" }));
    const greeting = screen.getByLabelText("Saludo y explicación editable para Paula");
    fireEvent.change(greeting, { target: { value: "Hola Paula, ajustamos el despacho de hoy." } });

    expect(screen.getByText(/Hola Paula, ajustamos el despacho de hoy\. ¿Te parece bien recibir 24 sacos/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Aprobar borrador · simulación" }));
    expect(screen.getByText(/Aprobado por Diego en la simulación\. No se envió ningún mensaje real\./)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/No se envió ningún mensaje real/);

    fireEvent.click(screen.getByRole("button", { name: "Simular respuesta del cliente" }));
    fireEvent.click(screen.getByRole("button", { name: /Acepta 24 a las 14:00 y cancela 16/ }));
    expect(screen.getByText("Aceptado por Paula (simulación)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Confirmar nuevo acuerdo · simulación" }));
    expect(screen.getByText(/Reserva de 24 sacos registrada\. Entrega todavía pendiente\./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmar nuevo acuerdo · simulación" })).not.toBeInTheDocument();
    const comparison = screen.getByRole("region", { name: "Comparación de fuentes de P-101" });
    expect(comparison).toHaveTextContent("40 sacos antes de las 11:00");
    expect(comparison).toHaveTextContent("Acuerdo vigente: 24 sacos a las 14:00");
    expect(within(comparison).getByRole("button", { name: "W-102" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver cómo quedó en Relevo" })).toHaveAttribute("href", "/relevo");
    expect(screen.getByRole("link", { name: "Ver trazabilidad en Memoria" })).toHaveAttribute("href", "/memoria");

    const stored = JSON.parse(localStorage.getItem(KEY)!) as DemoState;
    expect(stored.stock["HI-25"]).toBe(0);
    expect(stored.orders.find((o) => o.id === "P-101")?.qty).toBe(24);
  });

  it("permite consultar la conversación de P-101 sin revelar el inventario ni la entrega prevista cuando falta Drive", async () => {
    await renderRoute("/pedidos/P-101", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: false } });
    const comparison = await screen.findByRole("region", { name: "Comparación de fuentes de P-101" });
    expect(comparison).toHaveTextContent("40 sacos antes de las 11:00");
    expect(comparison).not.toHaveTextContent(/24 sacos|14:00/);
    fireEvent.click(within(comparison).getByRole("button", { name: "W-101" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent("Conversación comercial");
  });

  it("P-101 rechazo muestra la tarea creada dentro del panel", async () => {
    seed({ ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } });
    render(
      <DemoProvider>
        <P101Flow />
      </DemoProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Preparar propuesta" }));
    fireEvent.click(screen.getByRole("button", { name: "Aprobar borrador · simulación" }));
    fireEvent.click(screen.getByRole("button", { name: "Simular respuesta del cliente" }));
    fireEvent.click(screen.getByRole("button", { name: "Mantiene el pedido original" }));

    expect(screen.getByText("Tarea interna preparada para Diego")).toBeInTheDocument();
  });

  it("P-102 reacciona al formulario: bloquea 40 y actualiza stock al pasar de 30 a 25", async () => {
    seed({ ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } });
    render(
      <DemoProvider>
        <ChangeForm id="P-102" />
      </DemoProvider>,
    );

    const input = screen.getByLabelText("Nueva cantidad (bolsas)");
    const confirmBtn = screen.getByRole("button", { name: "Confirmar cambio y reserva · simulación" });

    fireEvent.change(input, { target: { value: "40" } });
    expect(confirmBtn).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(/Faltan 5 bolsas/);

    fireEvent.change(input, { target: { value: "30" } });
    expect(confirmBtn).not.toBeDisabled();
    fireEvent.click(confirmBtn);
    expect((JSON.parse(localStorage.getItem(KEY)!) as DemoState).stock["CO-1"]).toBe(5);

    fireEvent.change(input, { target: { value: "25" } });
    fireEvent.click(confirmBtn);
    const updated = JSON.parse(localStorage.getItem(KEY)!) as DemoState;
    expect(updated.stock["CO-1"]).toBe(10);
    expect(updated.orders.find((o) => o.id === "P-102")?.reserved).toBe(25);
    expect(screen.getByText(/Cambio confirmado: 25/)).toBeInTheDocument();
    const remote = JSON.stringify(confirmChange(updated, "P-102", 20, "Diego"));
    localStorage.setItem(KEY, remote);
    fireEvent(window, new StorageEvent("storage", { key: KEY, newValue: remote }));
    expect(screen.getByText(/Cantidad actual 20/)).toBeInTheDocument();
    expect(screen.queryByText(/Cambio confirmado: 25/)).toBeNull();
  });

  it("oculta pedidos de D-103 sin Drive en Inicio", async () => {
    await renderRoute("/inicio", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: false } });
    await waitFor(() => expect(screen.getByText("P-101 · Hotel Casa Verde")).toBeInTheDocument());
    expect(screen.queryByText(/Café Altura/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Restaurante Brasa/)).not.toBeInTheDocument();
  });

  it.each([
    ["draft", 0, "Paso actual", "Revisar discrepancia P-101"],
    ["waiting", 2, "Completado", "Aprobar propuesta"],
    ["review", 3, "Paso actual", "Confirmar el acuerdo en P-101"],
    ["kept", 3, "Paso actual", "Revisar la tarea de Diego en Relevo"],
  ])("la guía de Inicio muestra el hito completado y el paso actual de P-101 (etapa %s)", async (stage, currentIndex, status, label) => {
    const base = { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } };
    let state: DemoState = base;
    if (stage !== "draft") {
      const waiting = approveDraft(base, "Diego");
      state = stage === "waiting" ? waiting : simulateResponse(waiting, stage === "review" ? "accept" : "keep");
    }
    await renderRoute("/inicio", state);
    await waitFor(() => expect(screen.getByText(/Tu primer caso en Mycelium/)).toBeInTheDocument());
    const labelEl = screen.getByText(label);
    if (stage === "review" || stage === "kept") {
      expect(labelEl.closest("a")).toHaveAttribute("href", stage === "review" ? "/pedidos/P-101#confirmar-acuerdo" : "/relevo");
    }
    expect(labelEl.closest("li")!.textContent).toContain(status);
    expect(screen.getByRole("status")).toHaveTextContent(p101Progress(state).text);
    if (stage === "waiting") {
      const link = screen.getByRole("link", { name: /Simular respuesta del cliente/ });
      expect(link).toHaveAttribute("href", "/pedidos/P-101#simular-respuesta");
      fireEvent.click(link);
      expect(await screen.findByRole("button", { name: "Simular respuesta del cliente" })).toHaveAttribute("id", "simular-respuesta");
    }
  });

  it("muestra solo los eventos posteriores al último relevo y actualiza el corte al guardar", async () => {
    const base = { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } };
    const saved = saveHandoff(approveDraft(base, "Diego"), "Diego");
    await renderRoute("/relevo", simulateResponse(saved, "accept"));
    const changes = await screen.findByRole("region", { name: "Novedades desde el último relevo" });
    expect(changes).toHaveTextContent(/Respuesta simulada de Paula/);
    expect(changes).not.toHaveTextContent("Borrador para Paula aprobado");
    fireEvent.click(screen.getByRole("button", { name: "Guardar relevo" }));
    expect(changes).toHaveTextContent("H-2");
    expect(changes).toHaveTextContent("Sin novedades desde el último relevo.");
  });

  it("Bolete explica el envío vacío y permite continuar con una pregunta sugerida", async () => {
    await renderRoute("/inicio", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } });
    const section = await screen.findByRole("region", { name: "Pregunta a Bolete" });
    const input = within(section).getByLabelText("Tu pregunta");
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.click(within(section).getByRole("button", { name: "Preguntar" }));
    expect(input).toHaveAccessibleDescription("Escribe una pregunta para continuar.");
    expect(input).toHaveFocus();
    const suggestion = within(section).getByRole("button", { name: /entrega de hoy debo atender/ });
    fireEvent.click(suggestion);
    expect(input).toHaveValue(suggestion.textContent);
    expect(within(section).queryByRole("alert")).toBeNull();
    expect(section.querySelector("[aria-live=polite]")).toHaveTextContent(suggestion.textContent!);
  });

  it.each(["P-101", "P-102"])("permite volver al listado desde %s", async (id) => {
    await renderRoute(`/pedidos/${id}`, { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } });
    const back = await screen.findByRole("link", { name: "Volver a Pedidos" });
    expect(back).toHaveAttribute("href", "/pedidos");
    fireEvent.click(back);
    expect(await screen.findByRole("heading", { name: "Pedidos" })).toBeInTheDocument();
  });

  it("/pedidos/P-102 no filtra datos si falta Drive", async () => {
    await renderRoute("/pedidos/P-102", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: false } });
    await waitFor(() => expect(screen.getByText("Este pedido no está disponible con las fuentes cargadas.")).toBeInTheDocument());
    expect(screen.queryByText(/Café Altura/)).not.toBeInTheDocument();
  });

  it("/fuentes marca no disponibles y /relevo explica la portabilidad del contexto", async () => {
    await renderRoute("/fuentes", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: false } });
    await waitFor(() => expect(screen.getByText(/W-101 · Conversación comercial/)).toBeInTheDocument());
    expect(screen.getByText(/D-101 · Hoja Inventario · no disponible/)).toBeInTheDocument();
    cleanup();

    await renderRoute("/relevo", { ...initialState(), onboarded: true, sources: { whatsapp: true, drive: true } });
    await waitFor(() => expect(screen.getByText("El contexto se conserva para que otras herramientas puedan utilizarlo.")).toBeInTheDocument());
  });

  it.each([["cambio", "Revisar un cambio en P-102", "Pedido P-102"], ["relevo", "Preparar relevo", "Relevo de turno"]] as const)(
    "muestra la evidencia del mapa y abre el objetivo %s desde el cuarto paso", async (goal, action, heading) => {
      const s = initialState();
      s.step = 2;
      s.profile.goal = goal;
      s.sources = { drive: true, whatsapp: true };
      await renderRoute("/", s);
      const trigger = await screen.findByRole("button", { name: "Ver fuente W-101 de Compromiso" });
      trigger.focus();
      fireEvent.click(trigger);
      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByText("hace 15 h 30 min")).toBeInTheDocument();
      fireEvent.keyDown(dialog, { key: "Escape" });
      await waitFor(() => expect(trigger).toHaveFocus());
      fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
      expect(screen.getByText(/empieza por Hotel Casa Verde/)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: action }));
      expect(await screen.findByRole("heading", { name: heading })).toBeInTheDocument();
    },
  );

  it("muestra las cantidades vigentes por SKU solo con Drive cargado", async () => {
    const s = confirmChange({ ...initialState(), onboarded: true, sources: { drive: true, whatsapp: false } }, "P-102", 30, "Diego");
    await renderRoute("/pedidos", s);
    const region = await screen.findByRole("region", { name: /compromisos por SKU/ });
    const amounts = (sku: string) => within(region).getByRole("heading", { name: new RegExp(sku) }).parentElement!.querySelectorAll("dd");
    expect(Array.from(amounts("CO-1"), (dd) => dd.textContent)).toEqual(["5", "30", "30"]);
    expect(Array.from(amounts("HI-25"), (dd) => dd.textContent)).toEqual(["24", "0", "40"]);
    expect(Array.from(amounts("HP-25"), (dd) => dd.textContent)).toEqual(["30", "0", "18"]);
    cleanup();
    await renderRoute("/pedidos", { ...s, sources: { drive: false, whatsapp: true } });
    expect(await screen.findByText(/Falta Drive operaciones para leer/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /compromisos por SKU/ })).not.toBeInTheDocument();
  });

  it("copia el relevo filtrado, avisa si falla y reinicia el vencimiento en otra pestaña", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: { writeText } } }));
    const s = { ...initialState(), onboarded: true, sources: { drive: false, whatsapp: true } };
    await renderRoute("/relevo", s);
    const copy = await screen.findByRole("button", { name: "Copiar resumen de turno" });
    fireEvent.click(copy);
    expect(await screen.findByText("Resumen copiado al portapapeles.")).toBeInTheDocument();
    expect(writeText.mock.calls[0]![0]).toContain("Hotel Casa Verde");
    expect(writeText.mock.calls[0]![0]).not.toMatch(/Café Altura|Restaurante Brasa/);
    writeText.mockRejectedValueOnce(new Error("denied"));
    fireEvent.click(copy);
    expect(await screen.findByText(/El navegador no permitió copiar/)).toBeInTheDocument();
    const ask = /A qué hora llega la reposición/;
    fireEvent.click(screen.getByRole("button", { name: ask }));
    fireEvent.change(screen.getByLabelText("Vencimiento"), { target: { value: "Pendiente anterior" } });
    // The remote tab has already reset and re-entered the demo.
    const raw = JSON.stringify({ ...s, resetVersion: 1 });
    localStorage.setItem(KEY, raw);
    fireEvent(window, new StorageEvent("storage", { key: KEY, newValue: raw }));
    expect(screen.queryByLabelText("Vencimiento")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: ask }));
    expect(screen.getByLabelText("Vencimiento")).toHaveValue("28/11/2026 12:00");
  });
});
