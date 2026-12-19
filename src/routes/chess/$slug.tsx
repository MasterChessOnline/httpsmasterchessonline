import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessInCity = lazy(() => import("@/pages/ChessInCity"));

export const Route = createFileRoute("/chess/$slug")({
  ssr: false,
  component: ChessInCity,
});
