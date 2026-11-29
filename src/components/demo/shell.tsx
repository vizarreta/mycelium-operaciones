import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Home, Package, Brain, Database, ClipboardList, RotateCcw, Sparkles } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/demo/store";
import { SCENARIO_LABEL } from "@/lib/demo/data";
import { useNavigate } from "@tanstack/react-router";

const NAV = [
  { to: "/inicio", label: "Inicio", icon: Home },
  { to: "/pedidos", label: "Pedidos", icon: Package },
  { to: "/memoria", label: "Memoria", icon: Brain },
  { to: "/fuentes", label: "Fuentes", icon: Database },
  { to: "/relevo", label: "Relevo", icon: ClipboardList },
  { to: "/asistente", label: "Analizar con IA", icon: Sparkles },
] as const;

export function DemoBadges() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">Demo · datos ficticios</span>
      <span className="rounded-full border px-2.5 py-1 text-muted-foreground">Escenario de demostración · {SCENARIO_LABEL}</span>
    </div>
  );
}

export function ResetButton() {
  const { reset } = useDemo();
  const navigate = useNavigate();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm"><RotateCcw className="size-4 shrink-0" aria-hidden />Reiniciar demo</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Reiniciar la demo?</AlertDialogTitle>
          <AlertDialogDescription>Se restablecen pedidos, reservas, decisiones, fuentes y el onboarding.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => { reset(); void navigate({ to: "/" }); }}>Reiniciar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Brand() {
  return (
    <div className="min-w-0">
      <p className="truncate text-base font-semibold tracking-tight">Mycelium <span className="font-normal text-muted-foreground">Operaciones</span></p>
      <p className="truncate text-xs text-muted-foreground">Cada compromiso, con contexto</p>
    </div>
  );
}

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const { ready, state } = useDemo();
  return (
    <div className="min-h-screen overflow-x-clip bg-background md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="border-b bg-sidebar md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="p-4"><Brand /></div>
        <nav aria-label="Principal" className="grid grid-cols-3 gap-1 px-2 pb-2 md:flex md:flex-col">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-1 rounded-md px-1 sm:gap-2 sm:px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-ring" activeProps={{ className: "bg-sidebar-accent font-semibold text-primary" }}>
              <Icon className="size-4 shrink-0" aria-hidden />{label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:sticky md:top-0 md:z-20 md:bg-background/95 md:px-8 md:backdrop-blur">
          <DemoBadges />
          <ResetButton />
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">
          <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>
          {!ready ? <p className="text-muted-foreground">Cargando demo…</p> : !state.onboarded ? (
            <div className="rounded-lg border bg-card p-6">
              <p className="mb-3">Todavía no configuraste tu contexto.</p>
              <Button asChild><Link to="/">Ir al onboarding</Link></Button>
            </div>
          ) : children}
        </main>
      </div>
    </div>
  );
}

export function Avatar({ name }: { name: "Myko" | "Bolete" }) {
  return (
    <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${name === "Myko" ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}`}>
      {name[0]}
    </span>
  );
}

export function RiskBadge({ kind }: { kind: "riesgo" | "ok" | "sin" | "actualizado" }) {
  const map = {
    riesgo: { t: "⚠ Discrepancia", c: "bg-warning/15 text-warning-foreground border-warning/40" },
    ok: { t: "✓ Sin discrepancias según registros", c: "bg-primary/10 text-primary border-primary/30" },
    sin: { t: "? No evaluable: falta fuente", c: "bg-muted text-muted-foreground border-dashed" },
    actualizado: { t: "✓ Acuerdo actualizado; entrega pendiente", c: "bg-primary/10 text-primary border-primary/30" },
  }[kind];
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${map.c}`}>{map.t}</span>;
}
