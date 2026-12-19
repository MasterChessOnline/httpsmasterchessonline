import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessMap = lazy(() => import("@/pages/ChessMap"));

export const Route = createFileRoute("/chess-map")({
  ssr: false,
  component: ChessMap,
});
