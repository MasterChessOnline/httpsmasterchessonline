import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessForIndex = lazy(() => import("@/pages/ChessForIndex"));

export const Route = createFileRoute("/chess-for/")({
  ssr: false,
  component: ChessForIndex,
});
