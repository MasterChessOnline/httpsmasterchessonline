import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const CheckmatePatterns = lazy(() => import("@/pages/CheckmatePatterns"));

export const Route = createFileRoute("/learn/checkmate-patterns/")({
  ssr: false,
  component: CheckmatePatterns,
});
