import type { Order } from "@/lib/demo/data";
import { evaluateOrder, type DemoState } from "@/lib/demo/logic";

export function riskKind(s: DemoState, o: Order): "riesgo" | "ok" | "sin" | "actualizado" {
  if (o.status === "acuerdo_actualizado") return "actualizado";
  const e = evaluateOrder(s, o);
  if (!e.evaluable) return "sin";
  if (e.issues.length) return "riesgo";
  return "ok";
}
