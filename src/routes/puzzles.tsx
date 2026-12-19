import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Puzzles = lazy(() => import("@/pages/Puzzles"));

export const Route = createFileRoute("/puzzles")({
  ssr: false,
  component: Puzzles,
});
