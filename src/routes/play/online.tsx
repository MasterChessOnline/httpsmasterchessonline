import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PlayOnline = lazy(() => import("@/pages/PlayOnline"));

export const Route = createFileRoute("/play/online")({
  ssr: false,
  component: PlayOnline,
});
