import { BASE_ORDERS, BASE_SOURCES, BASE_STOCK, DEFAULT_DRAFT, P101_OFFER, P101_TERMS, PRODUCTS, SCENARIO_START, W102, type GoalId, type Order, type Sku, type Source } from "./data";

export type EventKind = "propuesta" | "decisión" | "fuente" | "solicitud" | "tarea" | "relevo";

export interface MemEvent {
  id: string;
  at: string;
  kind: EventKind;
  actor: string;
  title: string;
  before?: string;
  after?: string;
  refs: string[];
}

export interface Task { id: string; title: string; owner: string; due: string; refs: string[]; status: "pendiente" }
export interface Handoff { id: string; at: string; actor: string; lines: { text: string; refs: string[] }[]; pending: string[] }

export interface DemoState {
  version: 1;
  onboarded: boolean;
  step: number;
  profile: { name: string; role: string; pain: string; goal: GoalId };
  sources: { whatsapp: boolean; drive: boolean };
  accessRequests: string[];
  stock: Record<Sku, number>;
  orders: Order[];
  p101: { draft: string; draftApproved: boolean; approvedBy?: string; response: "accept" | "keep" | null; confirmed: boolean };
  events: MemEvent[];
  tasks: Task[];
  handoffs: Handoff[];
  clock: number;
}

export function initialState(): DemoState {
  return {
    version: 1,
    onboarded: false,
    step: 0,
    profile: { name: "Diego", role: "Operaciones", pain: "Coordinar entregas", goal: "priorizar" },
    sources: { whatsapp: false, drive: false },
    accessRequests: [],
    stock: { ...BASE_STOCK },
    orders: BASE_ORDERS.map((o) => ({ ...o, original: { ...o.original } })),
    p101: { draft: DEFAULT_DRAFT, draftApproved: false, response: null, confirmed: false },
    events: [],
    tasks: [],
    handoffs: [],
    clock: 0,
  };
}

/** Scenario clock: 09:00 plus 5 minutes per recorded action. Never follows the real clock. */
function nextTime(s: DemoState): [string, number] {
  const c = s.clock + 1;
  // Use UTC arithmetic to represent the fixed Lima wall clock in every browser.
  const iso = new Date(SCENARIO_START + c * 5 * 60_000).toISOString();
  return [`${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)} ${iso.slice(11, 16)}`, c];
}

function addEvent(s: DemoState, e: Omit<MemEvent, "at">): DemoState {
  if (s.events.some((x) => x.id === e.id)) return s;
  const [t, c] = nextTime(s);
  return { ...s, clock: c, events: [...s.events, { ...e, at: t }] };
}

function responseSource(s: DemoState): Source {
  const event = s.events.find((e) => e.id === "p101-response");
  return event ? { ...W102, date: event.at } : W102;
}

export function availableSources(s: DemoState): Source[] {
  const list = BASE_SOURCES.filter((src) => (src.group === "whatsapp" ? s.sources.whatsapp : s.sources.drive));
  if (s.p101.response === "accept") {
    list.push(responseSource(s));
  }
  return list;
}

export function sourceById(id: string, s: DemoState): Source | undefined {
  return id === W102.id ? responseSource(s) : BASE_SOURCES.find((x) => x.id === id);
}

export function sourceAge(date: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(date);
  if (!match) return "fecha desconocida";
  const [, day, month, year, hour, minute] = match;
  const timestamp = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  const minutes = (SCENARIO_START - timestamp) / 60_000;
  if (!minutes) return "al inicio del escenario";
  const hours = Math.floor(Math.abs(minutes) / 60);
  const remainder = Math.abs(minutes) % 60;
  const elapsed = [hours && `${hours} h`, remainder && `${remainder} min`].filter(Boolean).join(" ");
  return minutes > 0 ? `hace ${elapsed}` : `${elapsed} después del inicio`;
}

export function knownOrders(s: DemoState): Order[] {
  if (s.sources.drive) return s.orders;
  return s.orders.filter((o) => o.id === "P-101" && (s.sources.whatsapp || s.p101.confirmed));
}

export interface Evaluation {
  evaluable: boolean;
  shortage: number;
  capacity: number;
  timeGap: boolean;
  issues: string[];
}

export function evaluateOrder(s: DemoState, o: Order): Evaluation {
  const capacity = (s.stock[o.sku] ?? 0) + o.reserved;
  if (!s.sources.drive) return { evaluable: false, shortage: 0, capacity, timeGap: false, issues: [] };
  const shortage = Math.max(0, o.qty - capacity);
  const timeGap = o.scheduled > o.committed;
  const issues: string[] = [];
  const unit = PRODUCTS[o.sku].unit;
  if (shortage > 0) issues.push(`Faltan ${shortage} ${unit}: comprometidos ${o.qty}, disponibles ${capacity} según D-101.`);
  if (timeGap) issues.push(`Horario: comprometido ${o.committed}, entrega prevista ${o.scheduled} según D-102.`);
  return { evaluable: true, shortage, capacity, timeGap, issues };
}

export function getOrder(s: DemoState, id: string): Order | undefined {
  return s.orders.find((o) => o.id === id);
}

function patchOrder(s: DemoState, id: string, patch: Partial<Order>): DemoState {
  return { ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) };
}

export type ChangeCheck = { ok: true; capacity: number } | { ok: false; capacity: number; reason: string };

export function checkChange(s: DemoState, id: string, qty: number): ChangeCheck {
  const o = getOrder(s, id);
  if (!o) return { ok: false, capacity: 0, reason: "Pedido no encontrado." };
  const capacity = (s.stock[o.sku] ?? 0) + o.reserved;
  if (!s.sources.drive) return { ok: false, capacity, reason: "No se puede completar la evaluación: falta inventario o entregas." };
  if (!Number.isInteger(qty) || qty <= 0) return { ok: false, capacity, reason: "Escribe un número entero positivo." };
  if (qty > capacity) return { ok: false, capacity, reason: `Faltan ${qty - capacity} ${PRODUCTS[o.sku].unit} según los registros.` };
  return { ok: true, capacity };
}

/** Releases the order's own reservation and reserves the new quantity in one step. Idempotent. */
export function confirmChange(s: DemoState, id: string, qty: number, actor: string): DemoState {
  const o = getOrder(s, id);
  const check = checkChange(s, id, qty);
  if (!o || !check.ok) return s;
  if (o.qty === qty && o.reserved === qty) return s;
  const free = check.capacity - qty;
  let next: DemoState = { ...s, stock: { ...s.stock, [o.sku]: free } };
  next = patchOrder(next, id, { qty, reserved: qty });
  const unit = PRODUCTS[o.sku].unit;
  return addEvent(next, {
    id: `${id}-change-${o.qty}-${qty}-${s.events.length}`,
    kind: "decisión",
    actor,
    title: `Cambio de ${o.client} confirmado y reserva registrada (simulación)`,
    before: `${o.qty} ${unit} · reserva ${o.reserved}`,
    after: `${qty} ${unit} · reserva ${qty} · libre ${o.sku}: ${free}`,
    refs: ["D-101", "D-102", "D-103"],
  });
}

export function approveDraft(s: DemoState, actor: string): DemoState {
  if (s.p101.draftApproved || !s.sources.drive || !s.p101.draft.trim() || !s.p101.draft.includes(P101_TERMS)) return s;
  const next = { ...s, p101: { ...s.p101, draftApproved: true, approvedBy: actor } };
  return addEvent(next, { id: "p101-draft", kind: "propuesta", actor, title: "Borrador para Paula aprobado (no se envió ningún mensaje real)", after: s.p101.draft, refs: ["W-101", "D-101", "D-102"] });
}

export function simulateResponse(s: DemoState, r: "accept" | "keep"): DemoState {
  if (!s.p101.draftApproved || s.p101.response) return s;
  let next: DemoState = { ...s, p101: { ...s.p101, response: r } };
  if (r === "accept") {
    next = addEvent(next, { id: "p101-response", kind: "fuente", actor: "Paula (simulada)", title: `Respuesta simulada de Paula: acuerdo para recibir ${P101_TERMS}`, refs: ["W-102"] });
  } else {
    next = addEvent(next, { id: "p101-response", kind: "fuente", actor: "Paula (simulada)", title: "Respuesta simulada: mantiene el pedido original 40/11:00", refs: ["W-101"] });
    next = addTask(next, { id: "task-p101-keep", title: "Hotel Casa Verde mantiene 40 sacos a las 11:00: definir cómo atender la diferencia", owner: "Diego", due: "28/11/2026 10:00", refs: ["W-101", "D-101", "D-102"] });
  }
  return next;
}

export function confirmP101(s: DemoState, actor: string): DemoState {
  if (s.p101.response !== "accept" || s.p101.confirmed || !s.sources.drive) return s;
  const o = getOrder(s, "P-101");
  if (!o) return s;
  const capacity = (s.stock[o.sku] ?? 0) + o.reserved;
  const { qty, committed, cancelled } = P101_OFFER;
  if (capacity < qty) return s;
  let next: DemoState = { ...s, stock: { ...s.stock, [o.sku]: capacity - qty }, p101: { ...s.p101, confirmed: true } };
  next = patchOrder(next, "P-101", { qty, committed, reserved: qty, cancelled, status: "acuerdo_actualizado" });
  return addEvent(next, { id: "p101-confirm", kind: "decisión", actor, title: "Nuevo acuerdo confirmado (simulación). Entrega pendiente", before: `${o.qty} sacos · ${o.committed} · reserva ${o.reserved}`, after: `${qty} sacos · ${committed} · ${cancelled} cancelados · reserva ${qty}`, refs: ["W-101", "W-102", "D-101", "D-102"] });
}

export function addTask(s: DemoState, t: Omit<Task, "status">): DemoState {
  if (s.tasks.some((x) => x.id === t.id)) return s;
  const next = { ...s, tasks: [...s.tasks, { ...t, status: "pendiente" as const }] };
  return addEvent(next, { id: `ev-${t.id}`, kind: "tarea", actor: "Bolete", title: `Tarea interna preparada: ${t.title}`, after: `Responsable ${t.owner} · vence ${t.due}`, refs: t.refs });
}

export function requestAccess(s: DemoState, area: string, actor: string): DemoState {
  if (s.accessRequests.includes(area)) return s;
  const next = { ...s, accessRequests: [...s.accessRequests, area] };
  return addEvent(next, { id: `access-${area}`, kind: "solicitud", actor, title: `Solicitud de acceso a ${area} (pendiente; no concede acceso)`, refs: [] });
}

export function p101Progress(s: DemoState) {
  if (s.p101.confirmed) return { stage: "confirmed", text: "Acuerdo actualizado. Entrega pendiente. Diego verifica el despacho y la entrega." } as const;
  if (s.p101.response === "accept") return { stage: "review", text: `Respuesta simulada: Paula aceptó recibir ${P101_TERMS}. Queda pendiente que Diego confirme el nuevo acuerdo.` } as const;
  if (s.p101.response === "keep") return { stage: "kept", text: "Respuesta simulada: Paula mantiene el pedido original. Diego debe atender la diferencia." } as const;
  if (s.p101.draftApproved) return { stage: "waiting", text: "Borrador aprobado; pendiente de respuesta de Paula. No se envió ningún mensaje real." } as const;
  return { stage: "draft", text: "Diego debe preparar una propuesta para Paula." } as const;
}

export function buildHandoff(s: DemoState): Handoff["lines"] {
  const lines: Handoff["lines"] = [];
  const orders = s.sources.drive
    ? s.orders
    : s.orders.filter(
        (o) =>
          o.id === "P-101" &&
          (s.sources.whatsapp || s.p101.confirmed || s.p101.draftApproved || s.p101.response !== null),
      );
  for (const o of orders) {
    const unit = PRODUCTS[o.sku].unit;
    const ev = evaluateOrder(s, o);
    const progress = o.id === "P-101" ? p101Progress(s) : undefined;
    if (progress?.stage === "confirmed") {
      lines.push({ text: `${o.client}: ${o.qty} ${unit}, ${o.committed}. ${progress.text}`, refs: ["W-101", "W-102", "D-101", "D-102"] });
    } else if (!ev.evaluable) {
      const hasCommitment = o.id === "P-101" && (s.sources.whatsapp || s.p101.draftApproved || s.p101.response !== null);
      const known = hasCommitment ? `${o.client}: ${o.qty} ${unit} a las ${o.committed}` : o.id;
      const pending = progress && progress.stage !== "draft" ? ` ${progress.text}` : "";
      const refs = s.sources.whatsapp ? ["W-101"] : [];
      if (progress?.stage === "review") refs.push("W-102");
      lines.push({ text: `${known}. Falta Drive operaciones para evaluar disponibilidad.${pending}`, refs });
    } else if (ev.issues.length) {
      const refs = ["D-101", "D-102", "D-103"];
      if (progress && s.sources.whatsapp) refs.push("W-101");
      if (progress?.stage === "review") refs.push("W-102");
      lines.push({ text: `${o.client}: ${o.qty} ${unit} a las ${o.committed}, en riesgo. ${ev.issues.join(" ")} ${progress?.text ?? `Responsable: ${o.ops ?? o.sales ?? "sin asignar"}.`}`, refs });
    } else {
      const res = o.reserved ? ` Reserva ${o.reserved}.` : "";
      lines.push({ text: `${o.client}: ${o.qty} ${unit}, comprometido ${o.committed}, entrega prevista ${o.scheduled}.${res} Sin discrepancias según los registros. Responsable: ${o.ops ?? o.sales ?? "sin asignar"}.`, refs: ["D-101", "D-102", "D-103"] });
    }
  }
  if (!s.sources.drive) {
    lines.push({ text: "Falta Drive operaciones para consultar pedidos operativos, inventario y entregas.", refs: [] });
  }
  for (const t of s.tasks) lines.push({ text: `Tarea pendiente: ${t.title} (${t.owner}, vence ${t.due}).`, refs: t.refs });
  for (const a of s.accessRequests) lines.push({ text: `Solicitud de acceso a ${a}: pendiente de aprobación de la empresa.`, refs: [] });
  return lines;
}

export function saveHandoff(s: DemoState, actor: string): DemoState {
  const lines = buildHandoff(s);
  const id = `H-${s.handoffs.length + 1}`;
  const next = addEvent(s, { id: `ev-${id}`, kind: "relevo", actor, title: `Relevo ${id} guardado`, refs: [...new Set(lines.flatMap((l) => l.refs))] });
  const h: Handoff = { id, at: next.events.at(-1)!.at, actor, lines, pending: lines.filter((l) => /pendiente|riesgo/i.test(l.text)).map((l) => l.text) };
  return { ...next, handoffs: [...s.handoffs, h] };
}

export function exportContext(s: DemoState) {
  const orders = s.sources.drive
    ? knownOrders(s).map((o) => {
        if (!s.sources.whatsapp && o.contact) {
          const { contact: _contact, ...rest } = o;
          return { ...rest, producto: PRODUCTS[o.sku].name };
        }
        return { ...o, producto: PRODUCTS[o.sku].name };
      })
    : knownOrders(s).map(({ id, client, qty, committed }) => ({ id, client, qty, committed }));
  return {
    aviso: "Demo · datos ficticios con fuentes de muestra. El historial puede incluir nombres y texto introducidos durante la sesión.",
    escenario: "28/11/2026 09:00 America/Lima",
    empresa: "Andina Alimentos (ficticia)",
    rolUsuario: s.profile.role,
    fuentesDisponibles: availableSources(s).map(({ id, title, label, date, excerpt }) => ({ id, title, label, date, excerpt })),
    pedidos: orders,
    stockLibre: s.sources.drive ? s.stock : "No disponible: falta Drive operaciones",
    decisionesConfirmadas: s.events.filter((e) => e.kind === "decisión"),
    propuestas: s.events.filter((e) => e.kind === "propuesta"),
    pendientes: buildHandoff(s).filter((l) => /pendiente|riesgo/i.test(l.text)).map((l) => l.text),
  };
}

export type Answer = { text: string; refs: string[]; changeOrderId?: string };

const norm = (q: string) => q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function requestedTotal(question: string): number | undefined {
  const text = question.replace(/\bp[- ]?102\b/g, "").replace(/\bco-1\b/g, "");
  if (/\b(mas|menos|adicional(?:es)?|extras?|sumar|restar|entre|otras?|quitar|agregar|soles|euros|horas?)\b|\d\s*[:/%]|\b(?:aumentar|reducir|subir|bajar)\s+en\b/.test(text)) return;
  if (!/(?:\d\s*bolsas?\b|\ba\s+[+-]?\d)/.test(text)) return;
  const numbers = text.match(/[+-]?\d+(?:[.,]\d+)?/g) ?? [];
  if (numbers.length === 2 && !/\bde\s+\d+(?:\s+bolsas?)?\s+a\s+[+-]?\d/.test(text)) return;
  if (numbers.length !== 1 && numbers.length !== 2) return;
  return Number(numbers.at(-1)!.replace(",", "."));
}

export function answerQuestion(s: DemoState, q: string): Answer {
  const n = norm(q);
  if (/reposici|reponer/.test(n)) return { text: "No hay una hora de reposición confirmada en las fuentes disponibles.", refs: s.sources.drive ? ["D-101"] : [] };
  if (/cafe altura|\bp[- ]?102\b/.test(n) && /bolsas?|disponib|aument|cambi|subir|bajar|reducir|capacidad/.test(n)) {
    if (!s.sources.drive) return { text: "No se puede completar la evaluación: falta la fuente de inventario o entregas.", refs: [] };
    const qty = requestedTotal(n);
    if (qty === undefined) return { text: "¿A cuántas bolsas debe quedar el pedido de Café Altura? Puedes indicar el total en el formulario.", refs: [], changeOrderId: "P-102" };
    const c = checkChange(s, "P-102", qty);
    const result = c.ok ? `El pedido puede quedar en ${qty} bolsas.` : c.reason;
    return { text: `P-102 tiene capacidad para ${c.capacity} bolsas de CO-1. ${result}`, refs: ["D-101", "D-102", "D-103"] };
  }
  if (/(primero|priori|urgente)/.test(n) && /(entrega|pedido|atender)/.test(n)) {
    if (!s.sources.drive) return { text: "No puedo priorizar con seguridad: falta Drive operaciones (inventario y entregas). Ningún pedido debe considerarse seguro hasta cargarlo.", refs: s.sources.whatsapp ? ["W-101"] : [] };
    const risky = s.orders.filter((o) => evaluateOrder(s, o).issues.length);
    const p101 = risky.find((o) => o.id === "P-101");
    if (p101) {
      const commit = s.sources.whatsapp ? "W-101/D-103" : "D-103 (la conversación original no está disponible)";
      const progress = p101Progress(s);
      return { text: `Atiende primero P-101, Hotel Casa Verde. Según los registros disponibles, se prometieron 40 sacos de harina integral antes de las 11:00 (${commit}). El inventario de las 08:40 muestra 24 disponibles, una diferencia de 16 sacos (D-101), y la entrega está prevista a las 14:00 (D-102). ${progress.text}`, refs: [...(s.sources.whatsapp ? ["W-101"] : []), "D-103", "D-101", "D-102", ...(progress.stage === "review" ? ["W-102"] : [])] };
    }
    if (risky.length === 0) return { text: "Según los registros disponibles, ningún pedido muestra discrepancias ahora. Hotel Casa Verde tiene el acuerdo actualizado y su entrega sigue pendiente.", refs: ["D-101", "D-102"] };
  }
  return { text: "Esta demo todavía no tiene información para responder esa pregunta.", refs: [] };
}

export const SUGGESTED_QUESTIONS = [
  "¿Qué entrega de hoy debo atender primero y por qué?",
  "Café Altura quiere aumentar de 20 a 30 bolsas. ¿Tenemos disponibilidad?",
  "¿A qué hora llega la reposición de harina integral?",
];
