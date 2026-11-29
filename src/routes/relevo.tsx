import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Download, Save } from "lucide-react";
import { AppShell } from "@/components/demo/shell";
import { Refs } from "@/components/demo/evidence";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo/store";
import { addTask, answerQuestion, buildHandoff, exportContext, saveHandoff } from "@/lib/demo/logic";

export const Route = createFileRoute("/relevo")({
  head: () => ({ meta: [{ title: "Relevo · Mycelium Operaciones" }, { name: "description", content: "Resumen de turno con acuerdos, pendientes y responsables." }, { property: "og:title", content: "Relevo · Mycelium Operaciones" }, { property: "og:description", content: "Resumen de turno con acuerdos, pendientes y responsables." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Relevo de turno"><Body /></AppShell>,
});

function Body() {
  const { state, update } = useDemo();
  const lines = buildHandoff(state);
  const lastHandoff = state.handoffs.at(-1);
  const savedIndex = lastHandoff ? state.events.findIndex((event) => event.id === `ev-${lastHandoff.id}`) : -1;
  const changes = savedIndex >= 0 ? state.events.slice(savedIndex + 1) : [];
  const [askRepo, setAskRepo] = useState(false);
  const [due, setDue] = useState("28/11/2026 12:00");
  const [copyStatus, setCopyStatus] = useState("");
  const copySummary = async () => {
    const text = ["Relevo de turno · Mycelium Operaciones · demo con datos ficticios",
      ...lines.map((line) => line.text + (line.refs.length ? ` [${line.refs.join(", ")}]` : "")),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Resumen copiado al portapapeles.");
    } catch {
      setCopyStatus("El navegador no permitió copiar. Puedes seleccionar el resumen y copiarlo manualmente.");
    }
  };
  const hasRepoTask = state.tasks.some((t) => t.id === "task-repo");
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(exportContext(state), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mycelium-contexto-demo-datos-ficticios.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-6">
      {lastHandoff && (
        <section aria-labelledby="novedades-relevo" className="space-y-2 rounded-lg border bg-card p-4 text-sm">
          <h2 id="novedades-relevo" className="font-semibold">Novedades desde el último relevo</h2>
          <p className="text-muted-foreground">{lastHandoff.id} · {lastHandoff.at}</p>
          {savedIndex < 0 ? <p>El registro de guardado de este relevo no está disponible.</p> : changes.length ? (
            <ul className="space-y-2">{changes.map((event) => <li key={event.id}>
              <p>{event.title}</p><p className="text-xs text-muted-foreground">{event.actor} · {event.at}</p><Refs ids={event.refs} />
            </li>)}</ul>
          ) : <p>Sin novedades desde el último relevo.</p>}
        </section>
      )}
      <section className="rounded-lg border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Resumen actual</h2>
          <Link to="/memoria" className="text-xs underline focus-visible:outline-2 focus-visible:outline-ring">Ver cronología en Memoria</Link>
        </div>
        <ul className="space-y-3">{lines.map((l) => <li key={l.text} className="space-y-1 text-sm"><p>{l.text}</p><Refs ids={l.refs} /></li>)}</ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => update((s) => saveHandoff(s, s.profile.name))}><Save className="size-4" aria-hidden />Guardar relevo</Button>
          <Button variant="outline" onClick={copySummary}><Copy className="size-4" aria-hidden />Copiar resumen de turno</Button>
          <Button variant="outline" onClick={exportJson}><Download className="size-4" aria-hidden />Exportar contexto</Button>
        </div>
        {copyStatus && <p role="status" className="mt-3 text-sm text-muted-foreground">{copyStatus}</p>}
        <p className="mt-2 text-xs text-muted-foreground">El contexto se conserva para que otras herramientas puedan utilizarlo.</p>
        <p className="mt-1 text-xs text-muted-foreground">Demo con datos ficticios. El JSON excluye datos restringidos (costos, nómina y documentos personales); revisa los nombres y el texto que hayas escrito antes de compartirlo.</p>
      </section>
      <section className="rounded-lg border bg-card p-4 text-sm">
        <Button variant="secondary" className="h-auto min-h-9 whitespace-normal py-2 text-left" onClick={() => setAskRepo(true)}>¿A qué hora llega la reposición de harina integral?</Button>
        {askRepo && <div className="mt-3 space-y-3">
          <p>{answerQuestion(state, "reposición").text}</p>
          {hasRepoTask ? <p className="text-primary">Tarea interna preparada para Diego.</p> : <div className="flex flex-wrap items-end gap-2">
            <div><label htmlFor="due" className="mb-1 block font-medium">Vencimiento</label><Input id="due" value={due} onChange={(e) => setDue(e.target.value)} className="w-48 bg-background" /></div>
            <Button disabled={!due.trim()} onClick={() => update((s) => addTask(s, { id: "task-repo", title: "Confirmar hora de reposición de harina integral", owner: "Diego", due, refs: ["D-101"] }))}>Preparar tarea para Diego</Button>
          </div>}
        </div>}
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Relevos guardados</h2>
        {state.handoffs.length === 0 ? <p className="text-sm text-muted-foreground">Aún no guardaste ningún relevo.</p> : <ul className="space-y-2">{[...state.handoffs].reverse().map((h) => (
          <li key={h.id} className="space-y-1 rounded-lg border bg-card p-3 text-sm">
            <p className="font-medium">{h.id} · {h.at} · {h.actor}</p>
            <p className="text-muted-foreground">{h.lines.length} puntos · {h.pending.length} pendientes</p>
            {h.pending.length > 0 && <ul className="list-disc pl-5 text-xs text-muted-foreground">{h.pending.map((item) => <li key={item}>{item}</li>)}</ul>}
            <Refs ids={[...new Set(h.lines.flatMap((l) => l.refs))]} />
          </li>
        ))}</ul>}
      </section>
    </div>
  );
}
