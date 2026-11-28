import { describe, expect, it } from "vitest";
import { approveDraft, checkChange, confirmChange, confirmP101, evaluateOrder, getOrder, initialState, knownOrders, simulateResponse, answerQuestion, availableSources, buildHandoff, exportContext, p101Progress, requestAccess, saveHandoff, sourceById } from "@/lib/demo/logic";
import { composeP101Draft, extractDraftOpening, P101_DRAFTS, P101_TERMS } from "@/lib/demo/data";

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

describe("coherencia entre pantallas", () => {
  it("permite editar el saludo y conserva las condiciones aprobadas", () => {
    for (const draft of P101_DRAFTS) {
      const s = loaded();
      s.p101.draft = draft;
      const approved = approveDraft(s, "Diego");
      expect(approved.events[0]?.after).toBe(draft);
      expect(draft.includes(P101_TERMS)).toBe(true);
      expect(approved.orders).toBe(s.orders);
    }
    const custom = loaded();
    custom.p101.draft = composeP101Draft("Hola Paula, revisamos el almacén.");
    expect(extractDraftOpening(custom.p101.draft)).toBe("Hola Paula, revisamos el almacén.");
    expect(approveDraft(custom, "Diego").p101.draftApproved).toBe(true);

    const legacy = loaded();
    legacy.p101.draft = "Propongo 12 sacos a las 16:00.";
    expect(approveDraft(legacy, "Diego")).toBe(legacy);
  });

  it("muestra una sola etapa desde el borrador hasta la entrega pendiente", () => {
    const draft = loaded();
    const waiting = approveDraft(draft, "Diego");
    const review = simulateResponse(waiting, "accept");
    const confirmed = confirmP101(review, "Diego");
    const kept = simulateResponse(waiting, "keep");
    for (const s of [draft, waiting, review, confirmed, kept]) {
      expect(buildHandoff(s)[0]?.text.includes(p101Progress(s).text)).toBe(true);
    }
    expect([draft, waiting, review, confirmed, kept].map((s) => p101Progress(s).stage)).toEqual(["draft", "waiting", "review", "confirmed", "kept"]);
    expect(p101Progress(waiting).text).toContain("No se envió ningún mensaje real");
    expect(p101Progress(review).text).toContain("Respuesta simulada");
    expect(p101Progress(kept).text).toContain("Respuesta simulada");
    expect(buildHandoff(review)[0]?.refs.includes("W-102")).toBe(true);
    for (const ref of buildHandoff(confirmed)[0]?.refs ?? []) {
      expect(sourceById(ref, confirmed)).toBeDefined();
    }
    expect(getOrder(review, "P-101")?.qty).toBe(40);
    const partial = { ...review, sources: { whatsapp: false, drive: false } };
    expect(buildHandoff(partial)[0]?.text.includes(p101Progress(review).text)).toBe(true);
    expect(confirmP101(partial, "Diego")).toBe(partial);
  });

  it("aísla pedidos según fuentes cargadas y no filtra D-103 sin Drive", () => {
    expect(knownOrders(initialState())).toEqual([]);
    const onlyWa = { ...initialState(), sources: { whatsapp: true, drive: false } };
    expect(knownOrders(onlyWa).map((o) => o.id)).toEqual(["P-101"]);
    expect(buildHandoff(onlyWa).some((l) => /P-102|P-103|Café Altura|Restaurante Brasa/.test(l.text))).toBe(false);

    const onlyDrive = { ...initialState(), sources: { whatsapp: false, drive: true } };
    expect(knownOrders(onlyDrive)).toHaveLength(3);
    const driveExport = exportContext(onlyDrive);
    expect("contact" in driveExport.pedidos[0]!).toBe(false);
  });

  it("fecha W-102 en el momento de respuesta y avanza una vez por relevo", () => {
    let s = loaded();
    for (const area of ["Costos", "Nómina", "Documentos personales"]) s = requestAccess(s, area, "Diego");
    s = simulateResponse(approveDraft(s, "Diego"), "accept");
    expect(s.events.at(-1)?.at).toBe("28/11/2026 09:25");
    expect(availableSources(s).find((source) => source.id === "W-102")?.date).toBe(s.events.at(-1)?.at);
    expect(sourceById("W-102", s)?.date).toBe("28/11/2026 09:25");
    s = saveHandoff(s, "Diego");
    expect(s.handoffs[0]?.at).toBe("28/11/2026 09:30");
    expect(s.events.at(-1)?.at).toBe(s.handoffs[0]?.at);
    expect(confirmP101(s, "Diego").events.at(-1)?.at).toBe("28/11/2026 09:35");
  });

  it("exporta solo pedidos respaldados y conserva las decisiones históricas", () => {
    expect(exportContext(initialState()).pedidos).toEqual([]);
    const s = loaded();
    expect(exportContext(s).pedidos).toHaveLength(3);
    s.sources.drive = false;
    expect(exportContext(s).pedidos).toEqual([{ id: "P-101", client: "Hotel Casa Verde", qty: 40, committed: "11:00" }]);
    const confirmed = confirmP101(simulateResponse(approveDraft(loaded(), "Diego"), "accept"), "Diego");
    confirmed.sources = { whatsapp: false, drive: false };
    const json = exportContext(confirmed);
    expect(json.pedidos).toEqual([{ id: "P-101", client: "Hotel Casa Verde", qty: 24, committed: "14:00" }]);
    expect(json.decisionesConfirmadas).toHaveLength(1);
    expect(json.fuentesDisponibles.map((source) => source.id)).toEqual(["W-102"]);
  });

  it("evalúa el total solicitado y pide aclaración para un aumento ambiguo", () => {
    const s = loaded();
    expect(answerQuestion(s, "¿Puedo cambiar P-102 a 40 bolsas?").text.includes("Faltan 5")).toBe(true);
    expect(answerQuestion(s, "Café Altura quiere aumentar de 20 a 30 bolsas").text.includes("quedar en 30")).toBe(true);
    expect(answerQuestion(s, "Cambiar P102 a -5 bolsas").text.includes("entero positivo")).toBe(true);
    for (const q of ["¿Disponibilidad P-102?", "¿P-102 puede subir 5 bolsas más?", "¿20 o 40 bolsas para Café Altura?"]) {
      expect(answerQuestion(s, q).changeOrderId).toBe("P-102");
    }
    expect(answerQuestion(s, "¿Quién debe atender el teléfono?").text).toBe("Esta demo todavía no tiene información para responder esa pregunta.");
    expect(answerQuestion(s, "¿Qué entrega de hoy debo atender primero y por qué?").text).toContain("P-101");
  });
});
