import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const WatchGame = lazy(() => import("@/pages/WatchGame"));

export const Route = createFileRoute("/watch/$id")({
  ssr: false,
  component: WatchGame,
});
