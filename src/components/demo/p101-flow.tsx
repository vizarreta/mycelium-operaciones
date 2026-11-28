import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDemo } from "@/lib/demo/store";
import { approveDraft, checkChange, confirmP101, p101Progress, simulateResponse } from "@/lib/demo/logic";
import { DRAFT_OPENINGS, P101_DRAFTS, P101_OFFER, P101_TERMS } from "@/lib/demo/data";
import { Refs } from "./evidence";
import { Avatar } from "./shell";

export function P101Flow() {
  const { state, update } = useDemo();
  const p = state.p101;
  const actor = state.profile.name;
  const [drafting, setDrafting] = useState(p.draftApproved);
  const [simOpen, setSimOpen] = useState(false);
  const [opening, setOpening] = useState(DRAFT_OPENINGS[0]!);
  const progress = p101Progress(state);
  const recognized = P101_DRAFTS.includes(p.draft);
  const terms = P101_OFFER;
  const capacity = checkChange(state, "P-101", terms.qty);
  if (!state.sources.drive && !p.draftApproved) return <p className="rounded-md border border-dashed p-4 text-sm">Carga Drive operaciones para preparar una propuesta con el stock y el horario previstos.</p>;

  return (
    <section className="space-y-4 rounded-lg border bg-card p-4" aria-label="Resolver discrepancia">
      <div className="flex items-center gap-2"><Avatar name="Bolete" /><h2 className="font-semibold">Propuesta para Paula</h2></div>
      {!drafting && !p.draftApproved && <Button onClick={() => setDrafting(true)}>Preparar propuesta</Button>}
      {(drafting || p.draftApproved) && (
        <div className="space-y-3">
          {!p.draftApproved && <>
            <label htmlFor="draft-opening" className="block text-sm font-medium">Saludo y explicación para Paula</label>
            <select id="draft-opening" value={opening} className="w-full rounded-md border bg-background p-2 text-sm" onChange={(e) => setOpening(e.target.value)}>
              {DRAFT_OPENINGS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <p className="text-sm text-muted-foreground">Términos del acuerdo: {P101_TERMS}.</p>
          </>}
          <p className="text-sm font-medium">{p.draftApproved ? "Mensaje aprobado" : "Vista previa del mensaje"}</p>
          <blockquote className="rounded-md border-l-4 border-primary bg-background p-3 text-sm">{p.draftApproved ? p.draft : opening + " " + P101_TERMS}</blockquote>
          <Refs ids={["W-101", "D-101", "D-102"]} />
          {!p.draftApproved ? (
            <>
              <Button onClick={() => update((s) => ({ ...s, p101: { ...s.p101, draft: opening + " " + P101_TERMS } }))} disabled={!opening.trim()}>Preparar borrador</Button>
              <Button onClick={() => update((s) => approveDraft(s, actor))} disabled={!opening.trim()}>Aprobar borrador · simulación</Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Aprobado por {p.approvedBy} en la simulación.</p>
          )}
        </div>
      )}
      {p.draftApproved && <p role="status" className="rounded-md bg-primary/10 p-3 text-sm">{progress.text}</p>}
      {progress.stage === "waiting" && (
        <Button variant="outline" onClick={() => setSimOpen(true)}>Simular respuesta del cliente</Button>
      )}
      {p.response === "accept" && (
        <div className="space-y-3 rounded-md border bg-background p-3">
          <h3 className="font-semibold">Revisión del nuevo acuerdo</h3>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-md bg-muted p-2"><p className="text-xs text-muted-foreground">Original</p><p>40 sacos · 11:00</p></div>
            <div className="rounded-md bg-primary/10 p-2"><p className="text-xs text-muted-foreground">{p.confirmed ? "Vigente" : "Aceptado por Paula"}</p><p>{terms.qty} sacos · {terms.committed}</p></div>
            <div className="rounded-md bg-muted p-2"><p className="text-xs text-muted-foreground">{p.confirmed ? "Cancelados" : "Por cancelar"}</p><p>{terms.cancelled} sacos</p></div>
          </div>
          <Refs ids={["W-101", "W-102"]} />
          {!p.confirmed ? (
            <><Button disabled={!capacity.ok} onClick={() => update((s) => confirmP101(s, actor))}>Confirmar nuevo acuerdo · simulación</Button>
            {!capacity.ok && <p className="text-sm text-destructive">{capacity.reason}</p>}</>
          ) : (
            <p className="text-sm text-primary">Reserva de {terms.qty} sacos registrada.</p>
          )}
        </div>
      )}
      <Dialog open={simOpen} onOpenChange={setSimOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simular respuesta del cliente</DialogTitle>
            <DialogDescription>Respuestas ficticias de demostración. No proviene de una persona real.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Button onClick={() => { update((s) => simulateResponse(s, "accept")); setSimOpen(false); }}>{recognized ? "Acepta" : "Paula propone"} {terms.qty} a las {terms.committed} y cancela {terms.cancelled}</Button>
            <Button variant="outline" onClick={() => { update((s) => simulateResponse(s, "keep")); setSimOpen(false); }}>Mantiene el pedido original</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
