import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const WorldTournaments = lazy(() => import("@/pages/WorldTournaments"));

export const Route = createFileRoute("/world-tournaments")({
  ssr: false,
  component: WorldTournaments,
});
