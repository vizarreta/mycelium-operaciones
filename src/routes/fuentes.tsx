import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/demo/shell";
import { SourceCards } from "@/components/demo/onboarding";
import { useDemo } from "@/lib/demo/store";
import { availableSources } from "@/lib/demo/logic";

export const Route = createFileRoute("/fuentes")({
  head: () => ({ meta: [{ title: "Fuentes · Mycelium Operaciones" }, { name: "description", content: "Muestras de WhatsApp comercial y Drive operaciones cargadas en la demo." }, { property: "og:title", content: "Fuentes · Mycelium Operaciones" }, { property: "og:description", content: "Muestras de WhatsApp comercial y Drive operaciones cargadas en la demo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Fuentes"><Body /></AppShell>,
});

function Body() {
  const { state } = useDemo();
  const list = availableSources(state);
  return (
    <div className="space-y-6">
      <SourceCards />
      <p className="text-sm text-muted-foreground">No existe ninguna fuente que confirme la hora de reposición de harina integral.</p>
      <ul className="space-y-2">
        {list.length === 0 && <li className="text-muted-foreground">No hay muestras cargadas.</li>}
        {list.map((s) => (
          <li key={s.id} className="rounded-lg border bg-card p-4">
            <p className="font-medium">{s.id} · {s.title}</p>
            <p className="text-xs text-muted-foreground">{s.label} · {s.date} · responsable {s.owner}</p>
            <p className="mt-2 text-sm">{s.excerpt}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
