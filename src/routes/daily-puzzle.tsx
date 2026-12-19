import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DailyChallenge = lazy(() => import("@/pages/DailyChallenge"));

export const Route = createFileRoute("/daily-puzzle")({
  ssr: false,
  component: DailyChallenge,
});
