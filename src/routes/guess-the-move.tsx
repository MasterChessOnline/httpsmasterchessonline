import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const GuessTheMove = lazy(() => import("@/pages/GuessTheMove"));

export const Route = createFileRoute("/guess-the-move")({
  ssr: false,
  component: GuessTheMove,
});
