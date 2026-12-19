import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DailyPlan = lazy(() => import("@/pages/DailyPlan"));

export const Route = createFileRoute("/daily-plan")({
  ssr: false,
  component: DailyPlan,
});
