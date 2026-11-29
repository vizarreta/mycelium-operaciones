import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, RiskBadge } from "@/components/demo/shell";
import { riskKind } from "@/components/demo/order-status";
import { Refs } from "@/components/demo/evidence";
import { P101Flow } from "@/components/demo/p101-flow";
import { ChangeForm } from "@/components/demo/change-form";
import { AskBolete } from "@/components/demo/ask";
import { useDemo } from "@/lib/demo/store";
import { evaluateOrder, getOrder, knownOrders } from "@/lib/demo/logic";
import { PRODUCTS } from "@/lib/demo/data";

export const Route = createFileRoute("/pedidos/$id")({
  head: () => ({ meta: [{ title: "Pedido · Mycelium Operaciones" }, { name: "description", content: "Detalle del pedido con evidencia y siguiente acción." }, { property: "og:title", content: "Pedido · Mycelium Operaciones" }, { property: "og:description", content: "Detalle del pedido con evidencia y siguiente acción." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  return <AppShell title={`Pedido ${id}`}><Body id={id} /></AppShell>;
}

function Body({ id }: { id: string }) {
  const { state } = useDemo();
  const o = getOrder(state, id);
  if (!o) return <p>Ese pedido no existe en la demo. <Link to="/pedidos" className="underline">Ver pedidos</Link></p>;
  const known = knownOrders(state).some((x) => x.id === id);
  if (!known) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-5 text-sm">
        <p className="font-medium">Este pedido no está disponible con las fuentes cargadas.</p>
        <p className="mt-1 text-muted-foreground">Carga Drive operaciones (o WhatsApp comercial para P-101) para consultar sus datos sin suposiciones.</p>
        <div className="mt-3 flex flex-wrap gap-4">
          <Link to="/fuentes" className="underline focus-visible:outline-2 focus-visible:outline-ring">Ir a Fuentes</Link>
          <Link to="/pedidos" className="underline focus-visible:outline-2 focus-visible:outline-ring">Ver pedidos visibles</Link>
        </div>
      </div>
    );
  }
  const e = evaluateOrder(state, o);
  const unit = PRODUCTS[o.sku].unit;
  const d = state.sources.drive;
  const commitRef = [...(id === "P-101" && state.sources.whatsapp ? ["W-101"] : []), ...(d ? ["D-103"] : [])];
  const changed = o.status === "acuerdo_actualizado" || o.qty !== o.original.qty;
  return (
    <div className="space-y-5">
      <Link to="/pedidos" className="inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><span aria-hidden="true">←</span> Volver a Pedidos</Link>
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{o.client}</h2><RiskBadge kind={riskKind(state, o)} /></div>
      {id === "P-101" ? (
        <section id="evidencia-p101" aria-labelledby="comparar-fuentes" className="scroll-mt-24 space-y-3 rounded-lg border bg-card p-4">
          <h3 id="comparar-fuentes" className="font-semibold">Comparación de fuentes de P-101</h3>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Compromiso original</dt>
              <dd className="space-y-1">{commitRef.length ? <><p className="font-semibold">{o.original.qty} {unit} antes de las {o.original.committed}</p><Refs ids={commitRef} />{!state.sources.whatsapp && <p>La conversación original no está disponible. Se usa la hoja de pedidos.</p>}</> : "Falta la fuente del compromiso original."}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Inventario de {o.sku}</dt>
              <dd className="space-y-1">{d ? <><p className="font-semibold">{e.capacity} {unit} para este pedido</p><p>Libres: {state.stock[o.sku]} · Reservados: {o.reserved}</p><Refs ids={["D-101"]} /></> : "Falta Drive operaciones."}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Entrega prevista</dt>
              <dd className="space-y-1">{d ? <><p className="font-semibold">{o.scheduled}</p><Refs ids={["D-102"]} /></> : "Falta Drive operaciones."}</dd>
            </div>
          </dl>
          {state.p101.confirmed && <div className="space-y-1 border-t pt-2 text-sm"><p>Acuerdo vigente: {o.qty} {unit} a las {o.committed} · {o.cancelled} cancelados. Entrega pendiente.</p><Refs ids={["W-102"]} /></div>}
          <p className="text-sm">{PRODUCTS[o.sku].name} · Ventas: {o.sales} · Operaciones: {d ? o.ops : "falta fuente"}</p>
          {!d && <Link to="/fuentes" className="text-sm underline focus-visible:outline-ring">Cargar Drive operaciones</Link>}
        </section>
      ) : <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">Compromiso</p>
          <p className="text-xl font-semibold">{o.qty} {unit} · {o.committed}</p>
          {changed && <p className="text-sm text-muted-foreground">Original: {o.original.qty} {unit} · {o.original.committed}{o.cancelled > 0 ? ` · cancelados ${o.cancelled}` : ""}</p>}
          <p className="text-sm">{PRODUCTS[o.sku].name} ({o.sku}) · ventas: {o.sales ?? "—"} · operaciones: {d ? (o.ops ?? "—") : "falta fuente"}</p>
          <div className="mt-2"><Refs ids={o.status === "acuerdo_actualizado" ? [...commitRef, "W-102"] : commitRef} /></div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">Registros operativos</p>
          {d ? <>
            <p className="text-xl font-semibold">{e.capacity} {unit} para este pedido · entrega {o.scheduled}</p>
            <p className="text-sm">Libre {o.sku}: {state.stock[o.sku]} · reserva de este pedido: {o.reserved}</p>
            <div className="mt-2"><Refs ids={["D-101", "D-102"]} /></div>
          </> : <p className="text-sm">Falta fuente: carga Drive operaciones para ver stock y horario. <Link to="/fuentes" className="underline focus-visible:outline-2 focus-visible:outline-ring">Ir a Fuentes</Link></p>}
        </div>
      </div>}
      {e.issues.length > 0 && <div className="rounded-lg border-l-4 border-warning bg-card p-4 text-sm"><p className="font-medium">Según los registros disponibles:</p><ul className="mt-1 list-disc pl-5">{e.issues.map((i) => <li key={i}>{i}</li>)}</ul><p className="mt-2 text-xs text-muted-foreground">Una diferencia de horario a las 09:00 no significa un retraso consumado.</p></div>}
      {id === "P-101" && <P101Flow />}
      {id !== "P-101" && <ChangeForm key={id} id={id} />}
      <AskBolete />
    </div>
  );
}
