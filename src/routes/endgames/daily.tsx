import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DailyEndgame = lazy(() => import("@/pages/DailyEndgame"));

export const Route = createFileRoute("/endgames/daily")({
  ssr: false,
  component: DailyEndgame,
});
