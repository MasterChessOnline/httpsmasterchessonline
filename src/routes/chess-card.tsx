import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessCard = lazy(() => import("@/pages/ChessCard"));

export const Route = createFileRoute("/chess-card")({
  ssr: false,
  component: ChessCard,
});
