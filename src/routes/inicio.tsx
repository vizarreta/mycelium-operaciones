import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, RiskBadge } from "@/components/demo/shell";
import { AskBolete } from "@/components/demo/ask";
import { Refs } from "@/components/demo/evidence";
import { riskKind } from "@/components/demo/order-status";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/demo/store";
import { evaluateOrder, knownOrders, p101Progress } from "@/lib/demo/logic";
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
  const visible = knownOrders(state);
  const evals = visible.map((o) => ({ o, e: evaluateOrder(state, o) }));
  const risky = evals.filter((x) => x.e.issues.length);
  const unevaluated = evals.filter((x) => !x.e.evaluable).length;
  const progress = p101Progress(state);
  const order = ["revisar", "aprobar", "responder", "confirmar"] as const;
  const currentIndex = ({ draft: 0, waiting: 2, review: 3, kept: 3, confirmed: 4 } as const)[progress.stage];
  const completedIndexes = new Set(order.slice(0, currentIndex).map((_, i) => i));
  const MILESTONES: { id: string; label: string; to?: "/pedidos/$id" | "/relevo" | "/fuentes"; hash?: string; params?: { id: "P-101" } }[] = [
    visible.some((o) => o.id === "P-101")
      ? { id: "revisar", label: "Revisar discrepancia P-101", to: "/pedidos/$id", params: { id: "P-101" }, hash: "evidencia-p101" }
      : { id: "revisar", label: "Cargar fuentes para revisar P-101", to: "/fuentes" },
    { id: "aprobar", label: "Aprobar propuesta" },
    { id: "responder", label: "Simular respuesta del cliente", ...(progress.stage === "waiting" ? { to: "/pedidos/$id" as const, params: { id: "P-101" as const }, hash: "simular-respuesta" } : {}) },
    progress.stage === "kept"
      ? { id: "confirmar", label: "Revisar la tarea de Diego en Relevo", to: "/relevo" }
      : { id: "confirmar", label: "Confirmar el acuerdo en P-101", to: "/pedidos/$id", params: { id: "P-101" }, ...(progress.stage === "review" ? { hash: "confirmar-acuerdo" } : {}) },
  ];
  const decisions: { t: string; to: "/pedidos/$id" | "/relevo" }[] = [];
  if ((progress.stage === "draft" && risky.some((x) => x.o.id === "P-101")) || progress.stage === "waiting" || progress.stage === "review") {
    decisions.push({ t: `Hotel Casa Verde · ${progress.text}`, to: "/pedidos/$id" });
  }
  for (const task of state.tasks) decisions.push({ t: `Tarea: ${task.title}`, to: task.id === "task-p101-keep" ? "/pedidos/$id" : "/relevo" });
  const actions = [
    { id: "priorizar", label: "Priorizar entregas", to: "/pedidos/$id" as const, params: { id: "P-101" } },
    { id: "cambio", label: "Revisar un cambio", to: "/pedidos/$id" as const, params: { id: "P-102" } },
    { id: "relevo", label: "Preparar relevo", to: "/relevo" as const },
  ].sort((a, b) => (a.id === state.profile.goal ? -1 : b.id === state.profile.goal ? 1 : 0));

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">Hola, {state.profile.name}. Tu objetivo de hoy: <strong className="text-foreground">{actions[0]?.label}</strong>.</p>
      {!state.p101.confirmed && (
        <details className="rounded-lg border bg-card p-4" open>
          <summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Tu primer caso en Mycelium</summary>
          <ol className="mt-2 list-none space-y-1 pl-0 text-sm">
            {MILESTONES.map((m, i) => {
              const completed = completedIndexes.has(i);
              const current = currentIndex === i;
              return (
                <li key={m.id} className="flex items-start gap-2">
                  <span className="shrink-0 text-xs">{completed ? "✓" : current ? "▶" : "○"}</span>
                  {m.to ? (
                    <Link to={m.to} hash={m.hash ?? ""} aria-current={current ? "step" : undefined} {...(m.params ? { params: m.params } : {})} className={`rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${current ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                      {m.label} <span className="text-xs text-muted-foreground">({completed ? "Completado" : current ? "Paso actual" : "Pendiente"})</span>
                    </Link>
                  ) : (
                    <span className={`${current ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                      {m.label} <span className="text-xs text-muted-foreground">({completed ? "Completado" : current ? "Paso actual" : "Pendiente"})</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-sm text-muted-foreground" role="status">{state.sources.drive || state.p101.draftApproved ? progress.text : "Carga Drive operaciones para evaluar el pedido."}</p>
        </details>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Pedidos visibles" value={String(visible.length)} note={state.sources.drive ? undefined : "Falta Drive: sin hoja de pedidos"} />
        <Stat label="Pedidos con discrepancias" value={state.sources.drive ? String(risky.length) : "—"} note={state.sources.drive ? undefined : unevaluated ? `${unevaluated} sin evaluar: falta Drive` : "Carga fuentes para evaluar"} />
        <Stat label="Decisiones pendientes" value={String(decisions.length)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((a, i) => a.to === "/relevo" ? <Button key={a.id} variant={i === 0 ? "default" : "outline"} asChild><Link to="/relevo">{a.label}</Link></Button> : <Button key={a.id} variant={i === 0 ? "default" : "outline"} asChild><Link to="/pedidos/$id" params={a.params ?? { id: "P-101" }}>{a.label}</Link></Button>)}
      </div>
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 font-semibold">Bandeja de decisiones</h2>
        {decisions.length === 0 ? <p className="text-sm text-muted-foreground">No hay decisiones pendientes.</p> : (
          <ul className="space-y-2">{decisions.map((d) => <li key={d.t} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-background p-3 text-sm"><span className="min-w-0">{d.t}</span><Button size="sm" variant="outline" asChild>{d.to === "/relevo" ? <Link to="/relevo">Abrir</Link> : <Link to="/pedidos/$id" params={{ id: "P-101" }}>Abrir</Link>}</Button></li>)}</ul>
        )}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Pedidos</h2>
        {evals.length === 0 ? (
          <p className="rounded-lg border border-dashed bg-card p-4 text-sm">
            No hay pedidos visibles porque todavía no se cargó WhatsApp comercial ni Drive operaciones.{" "}
            <Link to="/fuentes" className="underline focus-visible:outline-2 focus-visible:outline-ring">Ir a Fuentes</Link>
          </p>
        ) : evals.map(({ o, e }) => (
          <Link key={o.id} to="/pedidos/$id" params={{ id: o.id }} className="block rounded-lg border bg-card p-3 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{o.id} · {o.client}</span><RiskBadge kind={riskKind(state, o)} /></div>
            <p className="text-sm text-muted-foreground">{o.qty} {PRODUCTS[o.sku].unit} de {PRODUCTS[o.sku].name.toLowerCase()} · comprometido {o.committed}</p>
            {e.issues.map((i) => <p key={i} className="text-sm">⚠ {i}</p>)}
          </Link>
        ))}
        {risky.length > 0 && <Refs ids={[...(state.sources.whatsapp ? ["W-101"] : []), "D-101", "D-102"]} />}
      </section>
      <AskBolete />
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string | undefined }) {
  return <div className="rounded-lg border bg-card p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="text-3xl font-semibold">{value}</p>{note && <p className="text-xs text-muted-foreground">{note}</p>}</div>;
}
