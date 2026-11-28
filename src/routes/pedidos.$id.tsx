import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, RiskBadge } from "@/components/demo/shell";
import { riskKind } from "@/components/demo/order-status";
import { Refs } from "@/components/demo/evidence";
import { P101Flow } from "@/components/demo/p101-flow";
import { ChangeForm } from "@/components/demo/change-form";
import { AskBolete } from "@/components/demo/ask";
import { useDemo } from "@/lib/demo/store";
import { evaluateOrder, getOrder } from "@/lib/demo/logic";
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
  const e = evaluateOrder(state, o);
  const unit = PRODUCTS[o.sku].unit;
  const d = state.sources.drive;
  const commitRef = id === "P-101" && state.sources.whatsapp ? ["W-101", "D-103"] : ["D-103"];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{o.client}</h2><RiskBadge kind={riskKind(state, o)} /></div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">Compromiso</p>
          <p className="text-xl font-semibold">{o.qty} {unit} · {o.committed}</p>
          {o.status === "acuerdo_actualizado" && <p className="text-sm text-muted-foreground">Original: {o.original.qty} {unit} · {o.original.committed} · cancelados {o.cancelled}</p>}
          <p className="text-sm">{PRODUCTS[o.sku].name} ({o.sku}) · ventas: {o.sales ?? "—"} · operaciones: {o.ops ?? "—"}</p>
          <div className="mt-2"><Refs ids={o.status === "acuerdo_actualizado" ? [...commitRef, "W-102"] : commitRef} /></div>
          {id === "P-101" && !state.sources.whatsapp && <p className="mt-2 text-xs text-muted-foreground">La conversación original no está disponible; se usa la hoja de pedidos.</p>}
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">Registros operativos</p>
          {d ? <>
            <p className="text-xl font-semibold">{e.capacity} {unit} para este pedido · entrega {o.scheduled}</p>
            <p className="text-sm">Libre {o.sku}: {state.stock[o.sku]} · reserva de este pedido: {o.reserved}</p>
            <div className="mt-2"><Refs ids={["D-101", "D-102"]} /></div>
          </> : <p className="text-sm">Falta fuente: carga Drive operaciones para ver stock y horario. <Link to="/fuentes" className="underline">Ir a Fuentes</Link></p>}
        </div>
      </div>
      {e.issues.length > 0 && <div className="rounded-lg border-l-4 border-warning bg-card p-4 text-sm"><p className="font-medium">Según los registros disponibles:</p><ul className="mt-1 list-disc pl-5">{e.issues.map((i) => <li key={i}>{i}</li>)}</ul><p className="mt-2 text-xs text-muted-foreground">Una diferencia de horario a las 09:00 no significa un retraso consumado.</p></div>}
      {o.status === "acuerdo_actualizado" && <p className="rounded-lg bg-primary/10 p-4 text-sm text-primary">Acuerdo actualizado; entrega pendiente. La discrepancia queda resuelta según los datos del escenario.</p>}
      {id === "P-101" && <P101Flow />}
      {id !== "P-101" && <ChangeForm id={id} />}
      <AskBolete />
    </div>
  );
}
