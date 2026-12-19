import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const LearnChessIn7Days = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.LearnChessIn7Days })));

export const Route = createFileRoute("/learn-chess-in-7-days")({
  ssr: false,
  component: LearnChessIn7Days,
});
