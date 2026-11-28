import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/demo/shell";
import { Refs } from "@/components/demo/evidence";
import { useDemo } from "@/lib/demo/store";
import { availableSources } from "@/lib/demo/logic";
import { BASE_SOURCES } from "@/lib/demo/data";

export const Route = createFileRoute("/memoria")({
  head: () => ({ meta: [{ title: "Memoria · Mycelium Operaciones" }, { name: "description", content: "Cronología de compromisos, observaciones, propuestas y decisiones con su evidencia." }, { property: "og:title", content: "Memoria · Mycelium Operaciones" }, { property: "og:description", content: "Cronología de compromisos, observaciones, propuestas y decisiones con su evidencia." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Memoria"><Body /></AppShell>,
});

const KIND: Record<string, string> = { observación: "Observación", propuesta: "Propuesta", decisión: "Decisión", fuente: "Respuesta simulada", solicitud: "Solicitud", tarea: "Tarea", relevo: "Relevo" };

function Body() {
  const { state } = useDemo();
  const avail = new Set(availableSources(state).map((s) => s.id));
  const obs = BASE_SOURCES.filter((s) => avail.has(s.id)).sort((a, b) => a.date.localeCompare(b.date)).map((s) => ({ id: s.id, at: s.date, kind: "observación", actor: s.owner, title: s.id === "W-101" ? "Compromiso original: 40 sacos antes de las 11:00" : `${s.title}: ${s.excerpt}`, refs: [s.id] as string[], before: undefined as string | undefined, after: undefined as string | undefined }));
  const items = [...obs, ...state.events];
  if (!items.length) return <p className="text-muted-foreground">Todavía no hay recuerdos: carga fuentes o toma una decisión.</p>;
  return (
    <ol className="relative space-y-3 border-l pl-5">
      {items.map((e) => (
        <li key={e.id} className="rounded-lg border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs"><span className={`rounded-full px-2 py-0.5 font-medium ${e.kind === "decisión" ? "bg-primary text-primary-foreground" : e.kind === "propuesta" ? "bg-accent text-accent-foreground" : "bg-muted"}`}>{KIND[e.kind] ?? e.kind}</span><span className="text-muted-foreground">{e.at} · {e.actor}</span></div>
          <p className="mt-1 font-medium">{e.title}</p>
          {(e.before || e.after) && <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-3">{e.before && <><dt className="text-muted-foreground">Antes</dt><dd>{e.before}</dd></>}{e.after && <><dt className="text-muted-foreground">{e.kind === "propuesta" ? "Contenido (no es un hecho confirmado)" : "Después"}</dt><dd>{e.after}</dd></>}</dl>}
          <div className="mt-2"><Refs ids={e.refs} /></div>
        </li>
      ))}
    </ol>
  );
}
