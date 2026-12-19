import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DailyChessPuzzleRedirect = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.DailyChessPuzzleRedirect })));

export const Route = createFileRoute("/daily-chess-puzzle")({
  ssr: false,
  component: DailyChessPuzzleRedirect,
});
