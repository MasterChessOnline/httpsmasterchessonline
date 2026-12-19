import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const FairPlay = lazy(() => import("@/pages/FairPlay"));

export const Route = createFileRoute("/fair-play")({
  ssr: false,
  component: FairPlay,
});
