import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const StreamerOverlay = lazy(() => import("@/pages/StreamerOverlay"));

export const Route = createFileRoute("/overlay/$username")({
  ssr: false,
  component: StreamerOverlay,
});
