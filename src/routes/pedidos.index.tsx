import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, RiskBadge } from "@/components/demo/shell";
import { riskKind } from "@/components/demo/order-status";
import { useDemo } from "@/lib/demo/store";
import { knownOrders } from "@/lib/demo/logic";
import { PRODUCTS, type Sku } from "@/lib/demo/data";

export const Route = createFileRoute("/pedidos/")({
  head: () => ({ meta: [{ title: "Pedidos · Mycelium Operaciones" }, { name: "description", content: "Pedidos del día con compromiso, stock y entrega prevista." }, { property: "og:title", content: "Pedidos · Mycelium Operaciones" }, { property: "og:description", content: "Pedidos del día con compromiso, stock y entrega prevista." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Pedidos"><List /></AppShell>,
});

function List() {
  const { state } = useDemo();
  const list = knownOrders(state);
  return (
    <div className="space-y-3">
      {state.sources.drive && (
        <section aria-labelledby="resumen-sku" className="space-y-2">
          <h2 id="resumen-sku" className="font-semibold">Inventario y compromisos por SKU</h2>
          <div className="grid gap-2 md:grid-cols-3">
            {(Object.keys(PRODUCTS) as Sku[]).map((sku) => {
              const orders = list.filter((order) => order.sku === sku);
              const reserved = orders.reduce((sum, order) => sum + order.reserved, 0);
              const committed = orders.reduce((sum, order) => sum + order.qty, 0);
              return (
                <div key={sku} className="rounded-lg border bg-card p-3 text-sm">
                  <h3 className="font-medium">{sku} · {PRODUCTS[sku].name} ({PRODUCTS[sku].unit})</h3>
                  <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-2">
                    <dt>Stock libre</dt><dd>{state.stock[sku]}</dd>
                    <dt>Reservado</dt><dd>{reserved}</dd>
                    <dt>Comprometido</dt><dd>{committed}</dd>
                  </dl>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {!state.sources.drive && (
        <p className="rounded-lg border border-dashed bg-card p-3 text-sm">
          Falta Drive operaciones para leer los pedidos operativos (D-103) y evaluar stock o entregas.{" "}
          <Link to="/fuentes" className="underline focus-visible:outline-2 focus-visible:outline-ring">Ir a Fuentes</Link>
        </p>
      )}
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay pedidos visibles con las fuentes cargadas actualmente.</p>
      ) : (
        <ul className="space-y-2">
          {list.map((o) => (
            <li key={o.id}>
              <Link to="/pedidos/$id" params={{ id: o.id }} className="block rounded-lg border bg-card p-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{o.id} · {o.client}</span><RiskBadge kind={riskKind(state, o)} /></div>
                <p className="text-sm text-muted-foreground">{o.sku} · {o.qty} {PRODUCTS[o.sku].unit} · comprometido {o.committed} · entrega prevista {state.sources.drive ? o.scheduled : "falta fuente"} · reserva {o.reserved}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
