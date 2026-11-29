import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo/store";
import { GOALS, PAINS, type GoalId } from "@/lib/demo/data";
import { requestAccess, type DemoState } from "@/lib/demo/logic";
import { Avatar, Brand, DemoBadges, ResetButton } from "./shell";
import { EvidenceChip, Refs } from "./evidence";

const STEPS = ["Tu contexto", "Dónde está la información", "Mapa y alcance", "Tu primer resultado"];
const ROLES = ["Operaciones", "Ventas", "Dirección"] as const;

function useSourceLoader() {
  const { update } = useDemo();
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  useEffect(() => () => { Object.values(timers.current).forEach(clearTimeout); }, []);
  const load = (g: "whatsapp" | "drive") => {
    if (timers.current[g]) clearTimeout(timers.current[g]);
    setLoading((l) => ({ ...l, [g]: true }));
    timers.current[g] = setTimeout(() => {
      delete timers.current[g];
      update((s) => ({ ...s, sources: { ...s.sources, [g]: true } }));
      setLoading((l) => ({ ...l, [g]: false }));
    }, 700);
  };
  const unload = (g: "whatsapp" | "drive") => {
    if (timers.current[g]) {
      clearTimeout(timers.current[g]);
      delete timers.current[g];
      setLoading((l) => ({ ...l, [g]: false }));
    }
    update((s) => ({ ...s, sources: { ...s.sources, [g]: false } }));
  };
  return { loading, load, unload };
}

export function SourceCards() {
  const { state } = useDemo();
  const { loading, load, unload } = useSourceLoader();
  const cards = [
    { g: "whatsapp" as const, t: "Cargar muestra de WhatsApp comercial", d: "Aporta lo que ventas prometió a cada cliente (W-101)." },
    { g: "drive" as const, t: "Cargar muestra de Drive operaciones", d: "Aporta inventario, entregas, pedidos y equipo (D-101 a D-104)." },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cards.map(({ g, t, d }) => {
        const on = state.sources[g];
        return (
          <div key={g} className="rounded-lg border bg-card p-4">
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            <p className="mt-3 flex items-center gap-1.5 text-sm" role="status">
              {loading[g] ? <><Loader2 className="size-4 animate-spin" aria-hidden />Cargando…</> : on ? <><Check className="size-4 text-primary" aria-hidden />Muestra disponible</> : "No cargada"}
            </p>
            <div className="mt-3">
              {on ? <Button variant="outline" size="sm" onClick={() => unload(g)}>Retirar muestra</Button> : <Button size="sm" disabled={!!loading[g]} onClick={() => load(g)}>Cargar muestra</Button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function mapItems(s: DemoState) {
  const w = s.sources.whatsapp, d = s.sources.drive;
  const st = (ok: boolean) => (ok ? "Disponible" : "Falta fuente");
  return [
    { k: "Cliente", v: w || d ? "Hotel Casa Verde" : "Sin fuente cargada", status: st(w || d), refs: d ? ["D-103"] : w ? ["W-101"] : [] },
    { k: "Pedido", v: d ? "P-101" : "Sin fuente cargada", status: st(d), refs: d ? ["D-103"] : [] },
    { k: "Compromiso", v: w ? "40 sacos antes de las 11:00" : d ? "40 sacos, comprometido 11:00 (sin chat original)" : "Sin fuente cargada", status: w ? "Disponible" : d ? "Necesita revisión" : "Falta fuente", refs: w ? ["W-101"] : d ? ["D-103"] : [] },
    { k: "Inventario", v: d ? "24 sacos HI-25 libres" : "Sin fuente cargada", status: st(d), refs: d ? ["D-101"] : [] },
    { k: "Entrega", v: d ? "Prevista 14:00" : "Sin fuente cargada", status: st(d), refs: d ? ["D-102"] : [] },
    { k: "Responsable", v: d ? "Sofía (ventas) · Diego (operaciones)" : w ? "Sofía (ventas, falta Drive)" : "Sin fuente cargada", status: d ? "Disponible" : w ? "Necesita revisión" : "Falta fuente", refs: d ? ["D-104"] : w ? ["W-101"] : [] },
  ];
}

export type OnboardingDestination =
  | { to: "/inicio" | "/relevo" }
  | { to: "/pedidos/$id"; params: { id: "P-101" | "P-102" } };

export function Onboarding({ onFinish }: { onFinish: (destination: OnboardingDestination) => void }) {
  const { state, update } = useDemo();
  const step = state.step;
  const [checkProfile, setCheckProfile] = useState(false);
  const p = state.profile;
  const setP = (patch: Partial<typeof p>) => update((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  const go = (n: number) => update((s) => ({ ...s, step: n }));
  const validateProfile = () => {
    const valid = !!(p.name.trim() && p.role.trim());
    setCheckProfile(!valid);
    if (!valid) go(0);
    return valid;
  };
  const next = () => {
    if (step === 0 && !validateProfile()) return;
    go(step + 1);
  };
  const finish = (destination: OnboardingDestination) => {
    if (!validateProfile()) return;
    onFinish(destination);
    update((s) => ({ ...s, onboarded: true }));
  };
  const explore = () => {
    if (!validateProfile()) return;
    onFinish({ to: "/inicio" });
    update((s) => ({ ...s, onboarded: true, sources: { whatsapp: true, drive: true }, step: 3 }));
    toast("Ejemplo cargado: se usaron las muestras de WhatsApp comercial y Drive operaciones (datos ficticios).");
  };
  const both = state.sources.whatsapp && state.sources.drive;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:sticky md:top-0 md:z-20 md:bg-background/95 md:px-8 md:backdrop-blur">
        <Brand />
        <div className="flex flex-wrap items-center gap-2"><DemoBadges /><ResetButton /></div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <ol className="mb-6 flex flex-wrap gap-2 text-xs" aria-label="Pasos">
          {STEPS.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className={`rounded-full px-3 py-1 ${i === step ? "bg-primary text-primary-foreground" : i < step ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}. {s}</li>)}
        </ol>

        <div className="mb-6 flex items-start gap-3">
          <Avatar name="Myko" />
          <div className="rounded-lg bg-card p-4 text-sm">
            {step === 0 && "Hola, soy Myko. Te haré cuatro preguntas para preparar tu espacio."}
            {step === 1 && "Elige dónde vive la información de tu trabajo. En esta demo se cargan muestras; no hay acceso real a WhatsApp ni a Drive."}
            {step === 2 && "Así se relacionan los datos del pedido más urgente. Toca una tarjeta para ver su fuente."}
            {step === 3 && "Listo. Este es tu primer resultado."}
          </div>
        </div>

        {step === 0 && (
          <section className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium">¿Cómo te llamas?</label>
              <Input id="name" required value={p.name} onChange={(e) => setP({ name: e.target.value })} aria-invalid={checkProfile && !p.name.trim()} aria-describedby={checkProfile && !p.name.trim() ? "name-err" : undefined} className="max-w-sm bg-card" />
              {checkProfile && !p.name.trim() && <p id="name-err" className="mt-1 text-sm text-destructive">Escribe tu nombre para continuar.</p>}
            </div>
            <div>
              <label htmlFor="role" className="mb-1 block text-sm font-medium">¿Cuál es tu rol?</label>
              <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Selector visual de rol">
                {ROLES.map((r) => <Button key={r} type="button" size="sm" variant={p.role === r ? "default" : "outline"} aria-pressed={p.role === r} onClick={() => setP({ role: r })}>{r}</Button>)}
              </div>
              <Input id="role" required value={p.role} onChange={(e) => setP({ role: e.target.value })} aria-invalid={checkProfile && !p.role.trim()} aria-describedby={checkProfile && !p.role.trim() ? "role-err" : "role-note"} className="max-w-sm bg-card" />
              <p id="role-note" className="mt-1 text-xs text-muted-foreground">El selector de roles solo demuestra la experiencia visual: no representa autenticación segura.</p>
              {checkProfile && !p.role.trim() && <p id="role-err" className="mt-1 text-sm text-destructive">Escribe tu rol para continuar.</p>}
            </div>
            <fieldset><legend className="mb-2 text-sm font-medium">¿Qué te hace perder más tiempo?</legend>
              <div className="flex flex-wrap gap-2">{PAINS.map((x) => <Button key={x} type="button" variant={p.pain === x ? "default" : "outline"} aria-pressed={p.pain === x} onClick={() => setP({ pain: x })}>{x}</Button>)}</div>
            </fieldset>
            <fieldset><legend className="mb-2 text-sm font-medium">¿Qué necesitas resolver hoy?</legend>
              <div className="flex flex-wrap gap-2">{GOALS.map((g) => <Button key={g.id} type="button" variant={p.goal === g.id ? "default" : "outline"} aria-pressed={p.goal === g.id} onClick={() => setP({ goal: g.id as GoalId })}>{g.label}</Button>)}</div>
            </fieldset>
            <div className="rounded-lg border bg-card p-4 text-sm">
              <p className="font-medium">Lo que entendí</p>
              <p className="mt-1">{p.name.trim() || "—"}, {p.role || "sin rol"}. Lo que más tiempo te quita: {p.pain.toLowerCase()}. Hoy quieres: {GOALS.find((g) => g.id === p.goal)?.label.toLowerCase()}. Puedes corregirlo arriba.</p>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-4">
            <SourceCards />
            {!both && <p className="text-sm text-muted-foreground">Puedes seguir con información parcial; te mostraré qué no se puede evaluar.</p>}
          </section>
        )}

        {step === 2 && (
          <section className="space-y-5">
            <ol className="grid gap-2 sm:grid-cols-3" aria-label="Mapa del pedido P-101">
              {mapItems(state).map((m, i) => (
                <li key={m.k} className="relative rounded-lg border bg-card p-3">
                  <p className="text-xs text-muted-foreground">{i + 1}. {m.k}</p>
                  <p className="font-medium">{m.v}</p>
                  <p className={`mt-1 text-xs font-medium ${m.status === "Disponible" ? "text-primary" : "text-warning-foreground"}`}>{m.status === "Disponible" ? "✓" : "⚠"} {m.status}</p>
                  {m.refs[0] && <div className="mt-2"><EvidenceChip id={m.refs[0]} mapItem={m.k} /></div>}
                </li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground">Última lectura: fecha del escenario (28/11/2026), no es sincronización en tiempo real.</p>
            <div className="rounded-lg border bg-card p-4 text-sm">
              <h2 className="font-semibold">Tu alcance</h2>
              <p className="mt-1">{p.name} puede consultar pedidos, conversaciones comerciales asignadas, stock y entregas. Permisos asignados por la empresa (experiencia simulada, sin seguridad real).</p>
              <ul className="mt-3 space-y-2">
                {["Costos", "Nómina", "Documentos personales"].map((a) => (
                  <li key={a} className="flex flex-wrap items-center justify-between gap-2">
                    <span>{a} · no incluido en esta demo</span>
                    {state.accessRequests.includes(a) ? <span className="text-xs text-muted-foreground">Solicitud pendiente</span> : <Button size="sm" variant="outline" onClick={() => update((s) => requestAccess(s, a, p.name))}>Solicitar acceso</Button>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-4">
            {both ? (
              <div className="rounded-lg border-l-4 border-warning bg-card p-5">
                <p className="text-lg font-semibold">{p.name}, empieza por Hotel Casa Verde. La promesa y los registros operativos no coinciden.</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                  <li>Cantidad: 40 sacos prometidos, 24 disponibles (faltan 16).</li>
                  <li>Horario: comprometido 11:00, entrega prevista 14:00.</li>
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">Dos observaciones del mismo pedido.</p>
                <div className="mt-3"><Refs ids={["W-101", "D-101", "D-102"]} /></div>
                <Button className="mt-4 h-auto min-h-9 whitespace-normal py-2" onClick={() => finish({ to: "/pedidos/$id", params: { id: "P-101" } })}>Entender y preparar una solución <ArrowRight className="size-4" aria-hidden /></Button>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed bg-card p-5 text-sm">
                <p className="font-semibold">Con las fuentes cargadas no puedo darte una prioridad completa.</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {state.sources.whatsapp ? <li>Puedo ver el compromiso con Hotel Casa Verde: 40 sacos antes de las 11:00.</li> : <li>Falta la conversación comercial original; el compromiso solo podrá leerse de la hoja de pedidos.</li>}
                  {state.sources.drive ? <li>Tengo inventario y entregas.</li> : <li>Sin Drive operaciones no puedo evaluar stock ni horarios. Ningún pedido aparece como seguro.</li>}
                </ul>
                <Button className="mt-4" onClick={() => finish({ to: "/inicio" })}>Ir a Inicio</Button>
              </div>
            )}
            {p.goal === "cambio" && <Button variant="outline" onClick={() => finish({ to: "/pedidos/$id", params: { id: "P-102" } })}>Revisar un cambio en P-102</Button>}
            {p.goal === "relevo" && <Button variant="outline" onClick={() => finish({ to: "/relevo" })}>Preparar relevo</Button>}
          </section>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" disabled={step === 0} onClick={() => go(step - 1)}>Atrás</Button>
          <div className="flex flex-wrap gap-2">
            {step === 1 && !both && <Button variant="outline" onClick={() => go(2)}>Continuar con información parcial</Button>}
            {step < 3 && (step !== 1 || both) && <Button onClick={next}>Continuar</Button>}
          </div>
        </div>
        <p className="mt-6 text-center text-sm"><button type="button" onClick={explore} className="rounded-sm underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Explorar ejemplo</button> <span className="text-muted-foreground">(carga ambas muestras y salta el onboarding)</span></p>
      </main>
    </div>
  );
}
