import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const CityChessHub = lazy(() => import("@/pages/CityChessHub"));

export const Route = createFileRoute("/chess-in/$citySlug")({
  ssr: false,
  component: CityChessHub,
});
