import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const TournamentLobby = lazy(() => import("@/pages/TournamentLobby"));

export const Route = createFileRoute("/tournaments/$id/")({
  ssr: false,
  component: TournamentLobby,
});
