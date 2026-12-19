import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessRatingExplained = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.ChessRatingExplained })));

export const Route = createFileRoute("/chess-rating-explained")({
  ssr: false,
  component: ChessRatingExplained,
});
