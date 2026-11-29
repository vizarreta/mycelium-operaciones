import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo/store";
import { answerQuestion, SUGGESTED_QUESTIONS } from "@/lib/demo/logic";
import { Avatar } from "./shell";
import { Refs } from "./evidence";

export function AskBolete({ onAnswer }: { onAnswer?: (q: string) => void }) {
  const { state } = useDemo();
  const [q, setQ] = useState("");
  const [question, setQuestion] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);
  const answer = question ? answerQuestion(state, question) : null;
  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setInvalid(true);
      inputRef.current?.focus();
      return;
    }
    setInvalid(false);
    setQuestion(trimmed);
    onAnswer?.(trimmed);
  };
  return (
    <section className="rounded-lg border bg-card p-4" aria-labelledby="ask-title">
      <div className="mb-3 flex items-center gap-2"><Avatar name="Bolete" /><h2 id="ask-title" className="font-semibold">Pregunta a Bolete</h2></div>
      <p className="mb-2 text-sm">Prueba una de estas preguntas</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.filter((_, idx) => state.sources.drive || idx !== 1).map((s) => <Button key={s} variant="outline" size="sm" className="h-auto whitespace-normal text-left" onClick={() => { setQ(s); ask(s); }}>{s}</Button>)}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <label htmlFor="ask" className="sr-only">Tu pregunta</label>
        <Input id="ask" ref={inputRef} value={q} aria-invalid={invalid} aria-describedby={invalid ? "ask-error" : undefined} onChange={(e) => { setQ(e.target.value); if (e.target.value.trim()) setInvalid(false); }} placeholder="Escribe tu pregunta" className="bg-background" />
        <Button type="submit">Preguntar</Button>
      </form>
      {invalid && <p id="ask-error" role="alert" className="mt-2 text-sm text-destructive">Escribe una pregunta para continuar.</p>}
      {answer && (
        <div className="mt-4 space-y-2 rounded-md bg-background p-3 text-sm" aria-live="polite">
          <p className="text-muted-foreground">“{question}”</p>
          <p>{answer.text}</p>
          {answer.changeOrderId && <Link to="/pedidos/$id" params={{ id: answer.changeOrderId }} hash="cambio-cantidad" className="inline-block rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Abrir formulario de Café Altura</Link>}
          <Refs ids={answer.refs} />
        </div>
      )}
    </section>
  );
}
