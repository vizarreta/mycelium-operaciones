import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo/store";
import { answerQuestion, SUGGESTED_QUESTIONS, type Answer } from "@/lib/demo/logic";
import { Avatar } from "./shell";
import { Refs } from "./evidence";

export function AskBolete({ onAnswer }: { onAnswer?: (q: string) => void }) {
  const { state } = useDemo();
  const [q, setQ] = useState("");
  const [a, setA] = useState<{ q: string; a: Answer } | null>(null);
  const ask = (text: string) => { if (!text.trim()) return; setA({ q: text, a: answerQuestion(state, text) }); onAnswer?.(text); };
  return (
    <section className="rounded-lg border bg-card p-4" aria-labelledby="ask-title">
      <div className="mb-3 flex items-center gap-2"><Avatar name="Bolete" /><h2 id="ask-title" className="font-semibold">Pregunta a Bolete</h2></div>
      <div className="mb-3 flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((s) => <Button key={s} variant="secondary" size="sm" className="h-auto whitespace-normal text-left" onClick={() => { setQ(s); ask(s); }}>{s}</Button>)}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <label htmlFor="ask" className="sr-only">Tu pregunta</label>
        <Input id="ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribe tu pregunta" className="bg-background" />
        <Button type="submit">Preguntar</Button>
      </form>
      {a && (
        <div className="mt-4 space-y-2 rounded-md bg-background p-3 text-sm" aria-live="polite">
          <p className="text-muted-foreground">“{a.q}”</p>
          <p>{a.a.text}</p>
          <Refs ids={a.a.refs} />
        </div>
      )}
    </section>
  );
}
