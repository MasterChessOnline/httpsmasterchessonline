import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PlayerHeatmap = lazy(() => import("@/pages/PlayerHeatmap"));

export const Route = createFileRoute("/players/world")({
  ssr: false,
  component: PlayerHeatmap,
});
