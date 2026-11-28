import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { adviseOperation, type AdvisorResponse } from "@/lib/ai-advisor.functions";
import { useDemo } from "@/lib/demo/store";
import { availableSources, knownOrders } from "@/lib/demo/logic";
import { Avatar } from "./shell";

const EXAMPLES = {
  pedido: "Restaurante Brasa pide subir de 18 a 26 sacos de harina panadera para la entrega de hoy.",
  proveedor: "El molino avisa que mañana llegan 20 sacos de harina integral, sin hora confirmada.",
};

export function Advisor() {
  const { state } = useDemo();
  const [kind, setKind] = useState<"pedido" | "proveedor">("pedido");
  const [text, setText] = useState(EXAMPLES.pedido);
  const advise = useServerFn(adviseOperation);
  const m = useMutation<AdvisorResponse, Error, void>({
    mutationFn: () => advise({ data: {
      description: text,
      kind,
      context: {
        orders: knownOrders(state).map((o) => ({ id: o.id, client: o.client, sku: o.sku, qty: o.qty, committed: o.committed, scheduled: state.sources.drive ? o.scheduled : null, reserved: o.reserved, status: o.status })),
        stock: state.sources.drive ? state.stock : null,
        sources: availableSources(state).map((s) => s.id),
      },
    } }),
  });
  const r = m.data;
  const tooShort = text.trim().length < 5;
  return (
    <section className="space-y-4 rounded-lg border bg-card p-4" aria-labelledby="adv-title">
      <div className="flex items-center gap-2"><Avatar name="Bolete" /><h2 id="adv-title" className="font-semibold">Analizar con IA</h2></div>
      <p className="text-sm text-muted-foreground">Describe un pedido o una novedad de proveedor. Bolete consulta Vercel AI Gateway en el servidor con el estado actual de la demo para recomendar el siguiente paso. Es una recomendación: no cambia pedidos ni reservas.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de descripción">
        {(["pedido", "proveedor"] as const).map((k) => (
          <Button key={k} type="button" size="sm" variant={kind === k ? "default" : "outline"} aria-pressed={kind === k} onClick={() => { setKind(k); setText(EXAMPLES[k]); }}>
            {k === "pedido" ? "Pedido o cambio" : "Actualización de proveedor"}
          </Button>
        ))}
      </div>
      <label htmlFor="adv-text" className="sr-only">Descripción</label>
      <Textarea id="adv-text" rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="bg-background" />
      <Button disabled={tooShort || m.isPending} onClick={() => m.mutate()}>
        {m.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
        {m.isPending ? "Analizando…" : "Recomendar siguiente paso"}
      </Button>
      {!state.sources.drive && <p className="text-xs text-muted-foreground">Falta Drive operaciones: el análisis no podrá evaluar stock ni horarios.</p>}
      <div aria-live="polite">
        {m.isError && <p className="text-sm text-destructive">No se pudo completar el análisis. Inténtalo de nuevo.</p>}
        {r && !r.ok && (
          r.missingKey ? (
            <div className="space-y-2 rounded-md border border-dashed bg-background p-3 text-sm">
              <p>{r.error}</p>
              <div className="flex flex-wrap gap-3 text-xs">
                <Link to="/inicio" className="underline focus-visible:outline-2 focus-visible:outline-ring">Continuar con Pregunta a Bolete en Inicio</Link>
                <Link to="/pedidos/$id" params={{ id: "P-101" }} className="underline focus-visible:outline-2 focus-visible:outline-ring">Abrir pedido P-101</Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-destructive">{r.error}</p>
          )
        )}
        {r && r.ok && (
          <div className="space-y-3 rounded-md bg-background p-3 text-sm">
            <p className="text-xs font-medium text-muted-foreground">Riesgo estimado: {r.risk} · generado por IA, revisa antes de actuar</p>
            <div><p className="font-semibold">Siguiente paso</p><p>{r.nextStep}</p></div>
            <div><p className="font-semibold">Impacto en inventario</p><p>{r.inventoryImpact}</p>
              {r.affected.length > 0 && <ul className="mt-1 list-disc pl-5">{r.affected.map((a) => <li key={a.sku + a.change}><strong>{a.sku}</strong>: {a.change}</li>)}</ul>}
            </div>
            {r.uncertainties.length > 0 && <div><p className="font-semibold">Incertidumbres</p><ul className="list-disc pl-5">{r.uncertainties.map((u) => <li key={u}>{u}</li>)}</ul></div>}
          </div>
        )}
      </div>
    </section>
  );
}
