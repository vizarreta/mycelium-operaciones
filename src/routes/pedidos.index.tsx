import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, RiskBadge } from "@/components/demo/shell";
import { riskKind } from "@/components/demo/order-status";
import { useDemo } from "@/lib/demo/store";
import { PRODUCTS } from "@/lib/demo/data";

export const Route = createFileRoute("/pedidos/")({
  head: () => ({ meta: [{ title: "Pedidos · Mycelium Operaciones" }, { name: "description", content: "Pedidos del día con compromiso, stock y entrega prevista." }, { property: "og:title", content: "Pedidos · Mycelium Operaciones" }, { property: "og:description", content: "Pedidos del día con compromiso, stock y entrega prevista." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Pedidos"><List /></AppShell>,
});

function List() {
  const { state } = useDemo();
  return (
    <ul className="space-y-2">
      {state.orders.map((o) => (
        <li key={o.id}>
          <Link to="/pedidos/$id" params={{ id: o.id }} className="block rounded-lg border bg-card p-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{o.id} · {o.client}</span><RiskBadge kind={riskKind(state, o)} /></div>
            <p className="text-sm text-muted-foreground">{o.sku} · {o.qty} {PRODUCTS[o.sku].unit} · comprometido {o.committed} · entrega prevista {state.sources.drive ? o.scheduled : "falta fuente"} · reserva {o.reserved}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
