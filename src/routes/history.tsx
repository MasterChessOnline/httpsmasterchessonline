import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const GameHistory = lazy(() => import("@/pages/GameHistory"));

export const Route = createFileRoute("/history")({
  ssr: false,
  component: GameHistory,
});
