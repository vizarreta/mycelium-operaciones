import { describe, expect, it } from "vitest";
import { approveDraft, checkChange, confirmChange, confirmP101, evaluateOrder, getOrder, initialState, simulateResponse, answerQuestion } from "@/lib/demo/logic";

const loaded = () => ({ ...initialState(), sources: { whatsapp: true, drive: true } });

describe("P-101", () => {
  it("detecta 16 sacos de diferencia y horario 11:00 vs 14:00", () => {
    const s = loaded();
    const e = evaluateOrder(s, getOrder(s, "P-101")!);
    expect(e.shortage).toBe(16);
    expect(e.timeGap).toBe(true);
  });
  it("sin Drive no se evalúa ni se marca seguro", () => {
    const s = { ...initialState(), sources: { whatsapp: true, drive: false } };
    expect(evaluateOrder(s, getOrder(s, "P-101")!).evaluable).toBe(false);
  });
  it("aprobar el borrador no cambia el pedido", () => {
    const s = approveDraft(loaded(), "Diego");
    expect(getOrder(s, "P-101")!.qty).toBe(40);
    expect(s.stock["HI-25"]).toBe(24);
  });
  it("aceptación confirmada: 24/14:00, reserva 24, libre 0, sin duplicar", () => {
    let s = confirmP101(simulateResponse(approveDraft(loaded(), "Diego"), "accept"), "Diego");
    s = confirmP101(s, "Diego");
    const o = getOrder(s, "P-101")!;
    expect([o.qty, o.committed, o.reserved, o.cancelled]).toEqual([24, "14:00", 24, 16]);
    expect(s.stock["HI-25"]).toBe(0);
    expect(s.events.filter((e) => e.id === "p101-confirm")).toHaveLength(1);
  });
  it("rechazo mantiene 40/11:00 y crea una tarea", () => {
    const s = simulateResponse(approveDraft(loaded(), "Diego"), "keep");
    expect(getOrder(s, "P-101")!.qty).toBe(40);
    expect(s.tasks).toHaveLength(1);
    expect(confirmP101(s, "Diego")).toBe(s);
  });
});

describe("P-102", () => {
  it("40 bolsas: faltan 5", () => {
    const c = checkChange(loaded(), "P-102", 40);
    expect(c.ok).toBe(false);
  });
  it("30 deja libre 5; luego 25 deja libre 10; repetir no descuenta", () => {
    let s = confirmChange(loaded(), "P-102", 30, "Diego");
    expect(s.stock["CO-1"]).toBe(5);
    expect(confirmChange(s, "P-102", 30, "Diego").stock["CO-1"]).toBe(5);
    s = confirmChange(s, "P-102", 25, "Diego");
    expect(s.stock["CO-1"]).toBe(10);
    expect(getOrder(s, "P-102")!.reserved).toBe(25);
  });
});

it("reposición sin fuente no inventa hora", () => {
  expect(answerQuestion(loaded(), "¿A qué hora llega la reposición?").text).toBe("No hay una hora de reposición confirmada en las fuentes disponibles.");
});
