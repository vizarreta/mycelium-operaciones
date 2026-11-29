import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDemo } from "@/lib/demo/store";
import { approveDraft, checkChange, confirmP101, p101Progress, simulateResponse } from "@/lib/demo/logic";
import { composeP101Draft, DRAFT_OPENINGS, extractDraftOpening, P101_TERMS, P101_OFFER } from "@/lib/demo/data";
import { Refs } from "./evidence";
import { Avatar } from "./shell";

export function P101Flow() {
  const { state, update } = useDemo();
  const p = state.p101;
  const actor = state.profile.name;
  const [drafting, setDrafting] = useState(p.draftApproved);
  const [simOpen, setSimOpen] = useState(false);
  const [edit, setEdit] = useState<{ opening: string; draft: string }>();
  const opening = edit?.draft === p.draft ? edit.opening : extractDraftOpening(p.draft);
  const progress = p101Progress(state);
  const hasTerms = p.draft.includes(P101_TERMS);
  const terms = P101_OFFER;
  const capacity = checkChange(state, "P-101", terms.qty);
  const keepTask = state.tasks.find((t) => t.id === "task-p101-keep");
  if (!state.sources.drive && !p.draftApproved) return <p className="rounded-md border border-dashed p-4 text-sm">Carga Drive operaciones para preparar una propuesta con el stock y el horario previstos.</p>;

  const setOpeningAndDraft = (nextOpening: string) => {
    const composed = composeP101Draft(nextOpening);
    setEdit({ opening: nextOpening, draft: composed });
    update((s) => s.p101.draftApproved ? s : { ...s, p101: { ...s.p101, draft: composed } });
  };

  const previewDraft = composeP101Draft(opening);

  return (
    <section className="space-y-4 rounded-lg border bg-card p-4" aria-label="Resolver discrepancia">
      <div className="flex items-center gap-2"><Avatar name="Bolete" /><h2 className="font-semibold">Propuesta para Paula</h2></div>
      {!drafting && !p.draftApproved && <Button onClick={() => setDrafting(true)}>Preparar propuesta</Button>}
      {(drafting || p.draftApproved) && (
        <div className="space-y-3">
          {!p.draftApproved && <>
            <div className="space-y-1.5">
              <label htmlFor="draft-opening" className="block text-sm font-medium">Saludo y explicación editable para Paula</label>
              <Textarea
                id="draft-opening"
                rows={3}
                value={opening}
                onChange={(e) => setOpeningAndDraft(e.target.value)}
                aria-invalid={!opening.trim()}
                aria-describedby={!opening.trim() ? "draft-opening-err" : "draft-terms-help"}
                className="bg-background"
              />
              {!opening.trim() && <p id="draft-opening-err" className="text-sm text-destructive">Escribe un saludo o explicación para aprobar el borrador.</p>}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {DRAFT_OPENINGS.map((preset, idx) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={opening.trim() === preset ? "secondary" : "outline"}
                    onClick={() => setOpeningAndDraft(preset)}
                  >
                    Sugerencia {idx + 1}
                  </Button>
                ))}
              </div>
            </div>
            <p id="draft-terms-help" className="text-sm text-muted-foreground">Condiciones propuestas del acuerdo (fijas en la simulación): {P101_TERMS}.</p>
          </>}
          <p className="text-sm font-medium">{p.draftApproved ? "Mensaje aprobado (simulación)" : "Vista previa del mensaje"}</p>
          <blockquote className="rounded-md border-l-4 border-primary bg-background p-3 text-sm">{p.draftApproved ? p.draft : (previewDraft || "Escribe un saludo arriba para completar el borrador.")}</blockquote>
          <Refs ids={["W-101", "D-101", "D-102"]} />
          {!p.draftApproved ? (
            <div className="flex flex-wrap gap-2">
              <Button className="h-auto min-h-9 whitespace-normal py-2 text-center" onClick={() => update((s) => s.p101.draft === p.draft ? approveDraft(s, actor) : s)} disabled={!opening.trim()}>Aprobar borrador · simulación</Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aprobado por {p.approvedBy} en la simulación. No se envió ningún mensaje real.</p>
          )}
        </div>
      )}
      {p.draftApproved && <p role="status" className="rounded-md bg-primary/10 p-3 text-sm">{progress.text}</p>}
      {p.response === "keep" && keepTask && (
        <div className="rounded-md border border-warning/40 bg-background p-3 text-sm">
          <p className="font-medium">Tarea interna preparada para {keepTask.owner}</p>
          <p className="text-muted-foreground">{keepTask.title} · vence {keepTask.due}</p>
        </div>
      )}
      {p.response === "accept" && (
        <div className="space-y-3 rounded-md border bg-background p-3">
          <h3 className="font-semibold">Revisión del nuevo acuerdo</h3>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-md bg-muted p-2"><p className="text-xs text-muted-foreground">Original</p><p>40 sacos · 11:00</p></div>
            <div className="rounded-md bg-primary/10 p-2"><p className="text-xs text-muted-foreground">{p.confirmed ? "Vigente (acuerdo confirmado)" : "Aceptado por Paula (simulación)"}</p><p>{terms.qty} sacos · {terms.committed}</p></div>
            <div className="rounded-md bg-muted p-2"><p className="text-xs text-muted-foreground">{p.confirmed ? "Cancelados" : "Por cancelar"}</p><p>{terms.cancelled} sacos</p></div>
          </div>
          <Refs ids={["W-101", "W-102"]} />
          {!p.confirmed ? (
            <><Button id="confirmar-acuerdo" className="h-auto min-h-9 scroll-mt-24 whitespace-normal py-2" disabled={!capacity.ok} onClick={() => update((s) => confirmP101(s, actor))}>Confirmar nuevo acuerdo · simulación</Button>
            {!capacity.ok && <p className="text-sm text-destructive">{capacity.reason}</p>}</>
          ) : (
            <section className="space-y-2 rounded-md border border-primary/40 bg-card p-3">
              <h3 className="font-semibold">Acuerdo confirmado</h3>
              <p className="text-sm text-primary">Reserva de {terms.qty} sacos registrada. Entrega todavía pendiente.</p>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link to="/relevo" className="rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Ver cómo quedó en Relevo</Link>
                <Link to="/memoria" className="rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Ver trazabilidad en Memoria</Link>
              </div>
            </section>
          )}
        </div>
      )}
      {progress.stage === "waiting" && <Dialog open={simOpen} onOpenChange={setSimOpen}>
        <DialogTrigger asChild>
          <Button id="simular-respuesta" variant="outline" className="h-auto min-h-9 scroll-mt-24 whitespace-normal py-2">Simular respuesta del cliente</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simular respuesta del cliente</DialogTitle>
            <DialogDescription>Respuestas ficticias de demostración. No proviene de una persona real.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Button className="h-auto min-h-9 whitespace-normal py-2 text-left justify-start" onClick={() => { update((s) => simulateResponse(s, "accept")); setSimOpen(false); }}>{hasTerms ? "Acepta" : "Paula propone"} {terms.qty} a las {terms.committed} y cancela {terms.cancelled}</Button>
            <Button variant="outline" className="h-auto min-h-9 whitespace-normal py-2 text-left justify-start" onClick={() => { update((s) => simulateResponse(s, "keep")); setSimOpen(false); }}>Mantiene el pedido original</Button>
          </div>
        </DialogContent>
      </Dialog>}
    </section>
  );
}
