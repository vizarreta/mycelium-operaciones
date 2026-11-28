import { useState } from "react";
import { FileText, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDemo } from "@/lib/demo/store";
import { availableSources, sourceById } from "@/lib/demo/logic";

export function EvidenceChip({ id }: { id: string }) {
  const { state } = useDemo();
  const [open, setOpen] = useState(false);
  const available = availableSources(state).find((s) => s.id === id);
  const src = available ?? sourceById(id);
  if (!src) return null;
  const ok = !!available;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-ring ${ok ? "border-primary/40 bg-primary/10 text-primary" : "border-dashed border-muted-foreground/50 text-muted-foreground"}`}>
        {ok ? <FileText className="size-3" aria-hidden /> : <AlertTriangle className="size-3" aria-hidden />}
        {id}{ok ? "" : " · no disponible"}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{src.id} · {src.title}</DialogTitle>
            <DialogDescription>{src.label}</DialogDescription>
          </DialogHeader>
          {ok ? (
            <div className="space-y-3 text-sm">
              <blockquote className="rounded-md border-l-4 border-primary bg-card p-3">{src.excerpt}</blockquote>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted-foreground">
                <dt>Fecha</dt><dd className="text-foreground">{src.date}</dd>
                <dt>Responsable</dt><dd className="text-foreground">{src.owner}</dd>
              </dl>
            </div>
          ) : (
            <p className="text-sm">Esta fuente no está cargada en este momento, así que su contenido no se muestra. Las decisiones históricas conservan la referencia.</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Refs({ ids }: { ids: string[] }) {
  const real = ids.filter((i) => sourceById(i));
  if (!real.length) return null;
  return <div className="flex flex-wrap gap-1.5">{real.map((i) => <EvidenceChip key={i} id={i} />)}</div>;
}
