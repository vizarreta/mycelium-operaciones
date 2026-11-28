import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/demo/shell";
import { SourceCards } from "@/components/demo/onboarding";
import { useDemo } from "@/lib/demo/store";
import { availableSources, sourceAge } from "@/lib/demo/logic";
import { BASE_SOURCES, W102 } from "@/lib/demo/data";

export const Route = createFileRoute("/fuentes")({
  head: () => ({ meta: [{ title: "Fuentes · Mycelium Operaciones" }, { name: "description", content: "Muestras de WhatsApp comercial y Drive operaciones cargadas en la demo." }, { property: "og:title", content: "Fuentes · Mycelium Operaciones" }, { property: "og:description", content: "Muestras de WhatsApp comercial y Drive operaciones cargadas en la demo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Fuentes"><Body /></AppShell>,
});

function Body() {
  const { state } = useDemo();
  const avail = new Map(availableSources(state).map((s) => [s.id, s]));
  const catalog = state.p101.response === "accept" ? [...BASE_SOURCES, W102] : BASE_SOURCES;
  return (
    <div className="space-y-6">
      <SourceCards />
      <p className="text-sm text-muted-foreground">No existe ninguna fuente que confirme la hora de reposición de harina integral.</p>
      <ul className="space-y-2">
        {catalog.map((item) => {
          const loaded = avail.get(item.id);
          return loaded ? (
            <li key={item.id} className="rounded-lg border bg-card p-4">
              <p className="font-medium">{loaded.id} · {loaded.title}</p>
              <p className="text-xs text-muted-foreground">{loaded.label} · {loaded.date} · responsable {loaded.owner}</p>
              <p className="text-sm">Al inicio del escenario (09:00): {sourceAge(loaded.date)}</p>
              <p className="mt-2 text-sm">{loaded.excerpt}</p>
            </li>
          ) : (
            <li key={item.id} className="rounded-lg border border-dashed bg-card/60 p-4 text-sm text-muted-foreground">
              <p className="flex items-center gap-1.5 font-medium text-foreground"><AlertTriangle className="size-4" aria-hidden />{item.id} · {item.title} · no disponible</p>
              <p className="mt-1">Muestra no cargada en este momento; su contenido no se muestra. Las decisiones históricas conservan la referencia.</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
