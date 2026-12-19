import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Leaderboard = lazy(() => import("@/pages/Leaderboard"));

export const Route = createFileRoute("/leaderboard")({
  ssr: false,
  component: Leaderboard,
});
