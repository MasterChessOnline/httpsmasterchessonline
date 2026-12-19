import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const FirstGame = lazy(() => import("@/pages/FirstGame"));

export const Route = createFileRoute("/first-game")({
  ssr: false,
  component: FirstGame,
});
