import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDemo } from "@/lib/demo/store";
import { approveDraft, confirmP101, simulateResponse } from "@/lib/demo/logic";
import { Refs } from "./evidence";
import { Avatar } from "./shell";

export function P101Flow() {
  const { state, update } = useDemo();
  const p = state.p101;
  const actor = state.profile.name;
  const [drafting, setDrafting] = useState(p.draftApproved);
  const [simOpen, setSimOpen] = useState(false);
  if (!state.sources.drive) return <p className="rounded-md border border-dashed p-4 text-sm">No se puede preparar una propuesta: falta Drive operaciones para conocer stock y horario.</p>;

  return (
    <section className="space-y-4 rounded-lg border bg-card p-4" aria-label="Resolver discrepancia">
      <div className="flex items-center gap-2"><Avatar name="Bolete" /><h2 className="font-semibold">Propuesta para Paula</h2></div>
      {!drafting && !p.draftApproved && <Button onClick={() => setDrafting(true)}>Preparar propuesta</Button>}
      {(drafting || p.draftApproved) && (
        <div className="space-y-3">
          <label htmlFor="draft" className="text-sm font-medium">Borrador editable</label>
          <Textarea id="draft" rows={5} value={p.draft} disabled={p.draftApproved} className="bg-background" onChange={(e) => update((s) => ({ ...s, p101: { ...s.p101, draft: e.target.value } }))} />
          <Refs ids={["W-101", "D-101", "D-102"]} />
          {!p.draftApproved ? (
            <Button onClick={() => update((s) => approveDraft(s, actor))} disabled={!p.draft.trim()}>Aprobar borrador · simulación</Button>
          ) : (
            <p role="status" className="rounded-md bg-primary/10 p-3 text-sm text-primary">Borrador aprobado por {p.approvedBy}; pendiente de respuesta del cliente. No se envió ningún mensaje real.</p>
          )}
        </div>
      )}
      {p.draftApproved && !p.response && (
        <Button variant="outline" onClick={() => setSimOpen(true)}>Simular respuesta del cliente</Button>
      )}
      {p.response === "keep" && <p role="status" className="rounded-md border p-3 text-sm">Respuesta simulada: Paula mantiene 40 sacos a las 11:00. El compromiso y el riesgo siguen abiertos; se preparó una tarea interna para Diego.</p>}
      {p.response === "accept" && (
        <div className="space-y-3 rounded-md border bg-background p-3">
          <h3 className="font-semibold">Revisión del nuevo acuerdo</h3>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-md bg-muted p-2"><p className="text-xs text-muted-foreground">Original</p><p>40 sacos · 11:00</p></div>
            <div className="rounded-md bg-primary/10 p-2"><p className="text-xs text-muted-foreground">Propuesto</p><p>24 sacos · 14:00</p></div>
            <div className="rounded-md bg-muted p-2"><p className="text-xs text-muted-foreground">Cancelados</p><p>16 sacos</p></div>
          </div>
          <Refs ids={["W-101", "W-102"]} />
          {!p.confirmed ? (
            <Button onClick={() => update((s) => confirmP101(s, actor))}>Confirmar nuevo acuerdo · simulación</Button>
          ) : (
            <p role="status" className="text-sm text-primary">Acuerdo actualizado; entrega pendiente. Reserva de 24 sacos registrada.</p>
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
            <Button onClick={() => { update((s) => simulateResponse(s, "accept")); setSimOpen(false); }}>Acepta 24 a las 14:00 y cancela 16</Button>
            <Button variant="outline" onClick={() => { update((s) => simulateResponse(s, "keep")); setSimOpen(false); }}>Mantiene el pedido original</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
