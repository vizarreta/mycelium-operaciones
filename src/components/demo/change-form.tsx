import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo/store";
import { checkChange, confirmChange, getOrder } from "@/lib/demo/logic";
import { PRODUCTS } from "@/lib/demo/data";
import { Refs } from "./evidence";

export function ChangeForm({ id }: { id: string }) {
  const { state, update } = useDemo();
  const o = getOrder(state, id);
  const [val, setVal] = useState(id === "P-102" && o?.qty === 20 ? "30" : String(o?.qty ?? ""));
  const [submitted, setSubmitted] = useState(false);
  if (!o) return null;
  const qty = Number(val);
  const c = checkChange(state, id, qty);
  const unit = PRODUCTS[o.sku].unit;
  const same = o.qty === qty && o.reserved === qty;
  return (
    <section id="cambio-cantidad" className="space-y-3 rounded-lg border bg-card p-4" aria-label="Evaluar un cambio">
      <h2 className="font-semibold">Evaluar un cambio de cantidad</h2>
      <p className="text-sm text-muted-foreground">Cantidad actual {o.qty} · compromiso {o.committed} · entrega prevista {state.sources.drive ? o.scheduled : "falta fuente"} · reserva actual {o.reserved}</p>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="qty" className="mb-1 block text-sm font-medium">Nueva cantidad ({unit})</label>
          <Input id="qty" inputMode="numeric" value={val} onChange={(e) => { setVal(e.target.value); setSubmitted(false); }} className="w-32 bg-background" aria-describedby="qty-help" />
        </div>
        <Button className="h-auto min-h-9 whitespace-normal py-2" disabled={!c.ok || same} onClick={() => { update((s) => confirmChange(s, id, qty, state.profile.name)); setSubmitted(true); }}>Confirmar cambio y reserva · simulación</Button>
      </div>
      <p id="qty-help" className={`text-sm ${c.ok ? "" : "font-medium text-destructive"}`} role="status">
        {state.sources.drive && `Capacidad para este pedido: ${c.capacity} ${unit} (libre + reserva propia). `}
        {c.ok ? (same ? "Esta cantidad ya está confirmada y reservada." : "El cambio puede prepararse.") : c.reason}
      </p>
      {submitted && same && c.ok && <p className="text-sm text-primary">Cambio confirmado: {qty} {unit} en reserva (simulación).</p>}
      <p className="text-xs text-muted-foreground">Evaluación según los registros; disponibilidad real pendiente de validación operativa.</p>
      <Refs ids={["D-101", "D-102", "D-103"]} />
    </section>
  );
}
