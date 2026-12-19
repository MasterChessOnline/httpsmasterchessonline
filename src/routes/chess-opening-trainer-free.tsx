import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessOpeningTrainerFree = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.ChessOpeningTrainerFree })));

export const Route = createFileRoute("/chess-opening-trainer-free")({
  ssr: false,
  component: ChessOpeningTrainerFree,
});
