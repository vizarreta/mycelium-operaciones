import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Onboarding } from "@/components/demo/onboarding";
import { useDemo } from "@/lib/demo/store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Bienvenida · Mycelium Operaciones" }, { name: "description", content: "Configura tu contexto y resuelve tu primera discrepancia entre promesa y operación." }, { property: "og:title", content: "Bienvenida · Mycelium Operaciones" }, { property: "og:description", content: "Configura tu contexto y resuelve tu primera discrepancia entre promesa y operación." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Index,
});

function Index() {
  const { ready, state } = useDemo();
  const [destination, setDestination] = useState<"/inicio" | "/pedidos/$id">("/inicio");
  if (!ready) return <p className="p-8 text-muted-foreground">Cargando demo…</p>;
  if (state.onboarded) return destination === "/inicio"
    ? <Navigate to="/inicio" replace />
    : <Navigate to="/pedidos/$id" params={{ id: "P-101" }} replace />;
  return <Onboarding onFinish={setDestination} />;
}
