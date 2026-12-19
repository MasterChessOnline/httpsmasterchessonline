import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const GameReview = lazy(() => import("@/pages/GameReview"));

export const Route = createFileRoute("/game-review")({
  ssr: false,
  component: GameReview,
});
