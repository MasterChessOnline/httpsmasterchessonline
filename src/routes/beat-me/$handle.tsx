import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BeatMe = lazy(() => import("@/pages/BeatMe"));

export const Route = createFileRoute("/beat-me/$handle")({
  ssr: false,
  component: BeatMe,
});
