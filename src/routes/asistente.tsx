import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/demo/shell";
import { Advisor } from "@/components/demo/advisor";

export const Route = createFileRoute("/asistente")({
  head: () => ({ meta: [{ title: "Analizar con IA · Mycelium Operaciones" }, { name: "description", content: "Describe un pedido o una actualización de proveedor y recibe el siguiente paso recomendado." }, { property: "og:title", content: "Analizar con IA · Mycelium Operaciones" }, { property: "og:description", content: "Siguiente paso e impacto en inventario recomendados por IA." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <AppShell title="Analizar con IA"><Advisor /></AppShell>,
});
