import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PieceValues = lazy(() => import("@/pages/PieceValues"));

export const Route = createFileRoute("/piece-values")({
  ssr: false,
  component: PieceValues,
});
