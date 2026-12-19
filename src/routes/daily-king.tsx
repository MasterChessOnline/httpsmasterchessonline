import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DailyKingPage = lazy(() => import("@/pages/DailyKing"));

export const Route = createFileRoute("/daily-king")({
  ssr: false,
  component: DailyKingPage,
});
