import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const TournamentRegister = lazy(() => import("@/pages/TournamentRegister"));

export const Route = createFileRoute("/tournaments/$id/register")({
  ssr: false,
  component: TournamentRegister,
});
