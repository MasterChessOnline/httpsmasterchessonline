import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessForAge = lazy(() => import("@/pages/ChessForAge"));

export const Route = createFileRoute("/chess-for/$slug")({
  ssr: false,
  component: ChessForAge,
});
