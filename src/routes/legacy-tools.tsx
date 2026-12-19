import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessTools = lazy(() => import("@/pages/ChessTools"));

export const Route = createFileRoute("/legacy-tools")({
  ssr: false,
  component: ChessTools,
});
