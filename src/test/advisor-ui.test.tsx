import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { Advisor } from "@/components/demo/advisor";
import { DemoProvider } from "@/lib/demo/store";
import { initialState } from "@/lib/demo/logic";
import type { AdvisorResponse } from "@/lib/ai-advisor.functions";

const advise = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => advise }));
vi.mock("@/lib/ai-advisor.functions", () => ({ adviseOperation: advise }));
beforeEach(() => { localStorage.clear(); advise.mockReset(); });

it("expone solo el contexto disponible para el análisis sin Drive", async () => {
  const state = { ...initialState(), sources: { whatsapp: true, drive: false } };
  localStorage.setItem("mycelium-ops-demo-v1", JSON.stringify(state));
  advise.mockResolvedValueOnce({ ok: false, error: "Respuesta simulada" });
  render(<QueryClientProvider client={new QueryClient()}><DemoProvider><Advisor /></DemoProvider></QueryClientProvider>);
  fireEvent.click(screen.getByText("Ver contexto del análisis"));
  expect(screen.getByRole("button", { name: "W-101" })).toBeVisible();
  expect(screen.getByText(/P-101 · Hotel Casa Verde/)).toBeVisible();
  expect(screen.queryByText(/P-102 · Café Altura/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Recomendar siguiente paso" }));
  await screen.findByText("Respuesta simulada");
  expect(advise.mock.lastCall?.[0].data.context).toMatchObject({
    orders: [{ id: "P-101", reserved: null, scheduled: null }], sources: ["W-101"], stock: null,
  });
});

it("descarta una recomendación pendiente al cambiar de consulta", async () => {
  let finish!: (value: AdvisorResponse) => void;
  const pending = new Promise<AdvisorResponse>((resolve) => { finish = resolve; });
  advise.mockReturnValueOnce(pending);
  render(<QueryClientProvider client={new QueryClient()}><DemoProvider><Advisor /></DemoProvider></QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Recomendar siguiente paso" }));
  await screen.findByRole("button", { name: /Analizando/ });
  fireEvent.click(screen.getByRole("button", { name: "Actualización de proveedor" }));
  expect(await screen.findByRole("button", { name: "Recomendar siguiente paso" })).toBeEnabled();
  await act(async () => {
    finish({ ok: true, nextStep: "Revisar el primer pedido.", inventoryImpact: "Pendiente", affected: [], risk: "medio", uncertainties: [] });
    await pending;
  });
  expect(screen.queryByText("Revisar el primer pedido.")).toBeNull();
  expect(advise).toHaveBeenCalledTimes(1);
});
