import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const FamousGames = lazy(() => import("@/pages/FamousGames"));

export const Route = createFileRoute("/famous-games/")({
  ssr: false,
  component: FamousGames,
});
