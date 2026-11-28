import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Onboarding } from "@/components/demo/onboarding";
import { useDemo } from "@/lib/demo/store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Bienvenida · Mycelium Operaciones" }, { name: "description", content: "Configura tu contexto y resuelve tu primera discrepancia entre promesa y operación." }, { property: "og:title", content: "Bienvenida · Mycelium Operaciones" }, { property: "og:description", content: "Configura tu contexto y resuelve tu primera discrepancia entre promesa y operación." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Index,
});

function Index() {
  const { ready, state } = useDemo();
  const navigate = useNavigate();
  useEffect(() => { if (ready && state.onboarded && state.step === 0) void navigate({ to: "/inicio" }); }, [ready, state.onboarded, state.step, navigate]);
  if (!ready) return <p className="p-8 text-muted-foreground">Cargando demo…</p>;
  return <Onboarding />;
}
