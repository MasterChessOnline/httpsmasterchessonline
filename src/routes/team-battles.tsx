import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const TeamBattles = lazy(() => import("@/pages/TeamBattles"));

export const Route = createFileRoute("/team-battles")({
  ssr: false,
  component: TeamBattles,
});
