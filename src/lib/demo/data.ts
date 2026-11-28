export type Sku = "HI-25" | "CO-1" | "HP-25";
export type SourceGroup = "whatsapp" | "drive" | "sim";

export const PRODUCTS: Record<Sku, { name: string; unit: string }> = {
  "HI-25": { name: "Harina integral", unit: "sacos" },
  "CO-1": { name: "Café", unit: "bolsas" },
  "HP-25": { name: "Harina panadera", unit: "sacos" },
};

export const SCENARIO_DATE = "28/11/2026";
export const SCENARIO_LABEL = "28/11/2026 · 09:00 (Lima/Bogotá)";

export interface Source {
  id: string;
  title: string;
  label: string;
  group: SourceGroup;
  date: string;
  owner: string;
  excerpt: string;
}

export const BASE_SOURCES: Source[] = [
  {
    id: "W-101",
    title: "Conversación comercial · Hotel Casa Verde",
    label: "WhatsApp comercial · muestra",
    group: "whatsapp",
    date: "27/11/2026 17:30",
    owner: "Sofía",
    excerpt: "Sofía: “Confirmo 40 sacos de harina integral para mañana antes de las 11:00, Hotel Casa Verde”.",
  },
  {
    id: "D-101",
    title: "Hoja Inventario",
    label: "Drive operaciones · muestra",
    group: "drive",
    date: "28/11/2026 08:40",
    owner: "Diego",
    excerpt: "HI-25: 24 sacos libres · CO-1: 35 bolsas libres · HP-25: 30 sacos libres.",
  },
  {
    id: "D-102",
    title: "Hoja Entregas",
    label: "Drive operaciones · muestra",
    group: "drive",
    date: "28/11/2026 08:45",
    owner: "Diego",
    excerpt: "P-101: 14:00 · P-102: 10:00 · P-103: 12:00. Horas previstas de entrega, no de salida del vehículo.",
  },
  {
    id: "D-103",
    title: "Hoja Pedidos",
    label: "Drive operaciones · muestra",
    group: "drive",
    date: "28/11/2026 08:35",
    owner: "Diego",
    excerpt:
      "P-101 Hotel Casa Verde: 40 sacos HI-25, comprometido 11:00 · P-102 Café Altura: 20 bolsas CO-1, comprometido 12:00 · P-103 Restaurante Brasa: 18 sacos HP-25, comprometido 13:00.",
  },
  {
    id: "D-104",
    title: "Registro Equipo",
    label: "Drive operaciones · muestra",
    group: "drive",
    date: "28/11/2026 08:30",
    owner: "Laura",
    excerpt: "Diego: operaciones · Sofía: ventas · Laura: dirección.",
  },
];

export const W102: Source = {
  id: "W-102",
  title: "Respuesta simulada de Paula · Hotel Casa Verde",
  label: "Respuesta simulada · demo",
  group: "sim",
  date: "28/11/2026 09:15",
  owner: "Paula (cliente ficticia)",
  excerpt: "Paula: “Acepto 24 sacos a las 14:00; cancela los otros 16”.",
};

export type OrderStatus = "abierto" | "acuerdo_actualizado";

export interface Order {
  id: string;
  client: string;
  contact?: string;
  sku: Sku;
  qty: number;
  committed: string;
  scheduled: string;
  reserved: number;
  sales?: string;
  ops?: string;
  original: { qty: number; committed: string };
  cancelled: number;
  status: OrderStatus;
}

export const BASE_ORDERS: Order[] = [
  { id: "P-101", client: "Hotel Casa Verde", contact: "Paula", sku: "HI-25", qty: 40, committed: "11:00", scheduled: "14:00", reserved: 0, sales: "Sofía", ops: "Diego", original: { qty: 40, committed: "11:00" }, cancelled: 0, status: "abierto" },
  { id: "P-102", client: "Café Altura", sku: "CO-1", qty: 20, committed: "12:00", scheduled: "10:00", reserved: 0, sales: "Sofía", original: { qty: 20, committed: "12:00" }, cancelled: 0, status: "abierto" },
  { id: "P-103", client: "Restaurante Brasa", sku: "HP-25", qty: 18, committed: "13:00", scheduled: "12:00", reserved: 0, ops: "Diego", original: { qty: 18, committed: "13:00" }, cancelled: 0, status: "abierto" },
];

export const BASE_STOCK: Record<Sku, number> = { "HI-25": 24, "CO-1": 35, "HP-25": 30 };

export const DEFAULT_DRAFT =
  "Hola, Paula. Al revisar tu pedido encontramos una diferencia con lo acordado: el registro muestra 24 sacos disponibles y la entrega prevista es a las 14:00. ¿Te servirían 24 sacos en ese horario? Los otros 16 necesitan una alternativa que todavía debemos confirmar. Esperamos tu respuesta antes de cambiar el pedido.";

export const PAINS = ["Buscar acuerdos", "Coordinar entregas", "Entregar el turno"] as const;
export const GOALS = [
  { id: "priorizar", label: "Priorizar entregas" },
  { id: "cambio", label: "Revisar un cambio" },
  { id: "relevo", label: "Preparar relevo" },
] as const;
export type GoalId = (typeof GOALS)[number]["id"];
