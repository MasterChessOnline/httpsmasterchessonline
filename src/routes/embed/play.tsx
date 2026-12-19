import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const EmbedPlay = lazy(() => import("@/pages/EmbedPlay"));

export const Route = createFileRoute("/embed/play")({
  ssr: false,
  component: EmbedPlay,
});
