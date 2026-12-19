import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const TournamentsWall = lazy(() => import("@/pages/TournamentsWall"));

export const Route = createFileRoute("/tournaments/wall")({
  ssr: false,
  component: TournamentsWall,
});
