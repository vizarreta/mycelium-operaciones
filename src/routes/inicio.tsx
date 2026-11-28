import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, RiskBadge } from "@/components/demo/shell";
import { AskBolete } from "@/components/demo/ask";
import { Refs } from "@/components/demo/evidence";
import { riskKind } from "@/components/demo/order-status";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/demo/store";
import { evaluateOrder } from "@/lib/demo/logic";
import { PRODUCTS } from "@/lib/demo/data";

export const Route = createFileRoute("/inicio")({
  head: () => ({ meta: [{ title: "Inicio · Mycelium Operaciones" }, { name: "description", content: "Prioridades del día, discrepancias y decisiones pendientes." }, { property: "og:title", content: "Inicio · Mycelium Operaciones" }, { property: "og:description", content: "Prioridades del día, discrepancias y decisiones pendientes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Inicio,
});

function Inicio() {
  return <AppShell title="Inicio"><Body /></AppShell>;
}

function Body() {
  const { state } = useDemo();
  const evals = state.orders.map((o) => ({ o, e: evaluateOrder(state, o) }));
  const risky = evals.filter((x) => x.e.issues.length);
  const unevaluated = evals.filter((x) => !x.e.evaluable).length;
  const p = state.p101;
  const decisions: { t: string; to: "/pedidos/$id" | "/relevo"; id?: string }[] = [];
  if (risky.some((x) => x.o.id === "P-101")) decisions.push({ t: p.draftApproved ? (p.response === "keep" ? "Hotel Casa Verde mantiene el pedido: atender tarea interna" : "Borrador aprobado: pendiente de respuesta de Paula") : "Hotel Casa Verde: preparar propuesta para Paula", to: "/pedidos/$id", id: "P-101" });
  if (p.response === "accept" && !p.confirmed) decisions.push({ t: "Revisar y confirmar el nuevo acuerdo de Hotel Casa Verde", to: "/pedidos/$id", id: "P-101" });
  for (const t of state.tasks) decisions.push({ t: `Tarea: ${t.title}`, to: "/pedidos/$id", id: "P-101" });
  const actions = [
    { id: "priorizar", label: "Priorizar entregas", to: "/pedidos/$id" as const, params: { id: "P-101" } },
    { id: "cambio", label: "Revisar un cambio", to: "/pedidos/$id" as const, params: { id: "P-102" } },
    { id: "relevo", label: "Preparar relevo", to: "/relevo" as const },
  ].sort((a, b) => (a.id === state.profile.goal ? -1 : b.id === state.profile.goal ? 1 : 0));

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">Hola, {state.profile.name}. Tu objetivo de hoy: <strong className="text-foreground">{actions[0]?.label}</strong>.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Pedidos de hoy" value={String(state.orders.length)} />
        <Stat label="Pedidos con discrepancias" value={state.sources.drive ? String(risky.length) : "—"} note={state.sources.drive ? undefined : `${unevaluated} sin evaluar: falta Drive`} />
        <Stat label="Decisiones pendientes" value={String(decisions.length)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((a, i) => a.to === "/relevo" ? <Button key={a.id} variant={i === 0 ? "default" : "outline"} asChild><Link to="/relevo">{a.label}</Link></Button> : <Button key={a.id} variant={i === 0 ? "default" : "outline"} asChild><Link to="/pedidos/$id" params={a.params ?? { id: "P-101" }}>{a.label}</Link></Button>)}
      </div>
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 font-semibold">Bandeja de decisiones</h2>
        {decisions.length === 0 ? <p className="text-sm text-muted-foreground">No hay decisiones pendientes.</p> : (
          <ul className="space-y-2">{decisions.map((d) => <li key={d.t} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-background p-3 text-sm"><span className="min-w-0">{d.t}</span><Button size="sm" variant="outline" asChild><Link to="/pedidos/$id" params={{ id: d.id ?? "P-101" }}>Abrir</Link></Button></li>)}</ul>
        )}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Pedidos</h2>
        {evals.map(({ o, e }) => (
          <Link key={o.id} to="/pedidos/$id" params={{ id: o.id }} className="block rounded-lg border bg-card p-3 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{o.id} · {o.client}</span><RiskBadge kind={riskKind(state, o)} /></div>
            <p className="text-sm text-muted-foreground">{o.qty} {PRODUCTS[o.sku].unit} de {PRODUCTS[o.sku].name.toLowerCase()} · comprometido {o.committed}</p>
            {e.issues.map((i) => <p key={i} className="text-sm">⚠ {i}</p>)}
          </Link>
        ))}
        {risky.length > 0 && <Refs ids={["W-101", "D-101", "D-102"]} />}
      </section>
      <AskBolete />
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string | undefined }) {
  return <div className="rounded-lg border bg-card p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="text-3xl font-semibold">{value}</p>{note && <p className="text-xs text-muted-foreground">{note}</p>}</div>;
}
