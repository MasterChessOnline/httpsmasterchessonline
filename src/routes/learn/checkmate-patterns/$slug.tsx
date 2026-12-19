import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const CheckmatePatternDetail = lazy(() => import("@/pages/CheckmatePatternDetail"));

export const Route = createFileRoute("/learn/checkmate-patterns/$slug")({
  ssr: false,
  component: CheckmatePatternDetail,
});
