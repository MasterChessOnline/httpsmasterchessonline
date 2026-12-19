import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PuzzlePage = lazy(() => import("@/pages/PuzzlePage"));

export const Route = createFileRoute("/puzzle/$slug")({
  ssr: false,
  component: PuzzlePage,
});
