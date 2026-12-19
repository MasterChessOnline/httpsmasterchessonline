import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BeatNikola = lazy(() => import("@/pages/BeatNikola"));

export const Route = createFileRoute("/beat-nikola")({
  ssr: false,
  component: BeatNikola,
});
