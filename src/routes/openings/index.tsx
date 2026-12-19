import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const OpeningTrainer = lazy(() => import("@/pages/OpeningTrainer"));

export const Route = createFileRoute("/openings/")({
  ssr: false,
  component: OpeningTrainer,
});
