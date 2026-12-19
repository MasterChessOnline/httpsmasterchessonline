import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PlayGuest = lazy(() => import("@/pages/PlayGuest"));

export const Route = createFileRoute("/play-guest")({
  ssr: false,
  component: PlayGuest,
});
