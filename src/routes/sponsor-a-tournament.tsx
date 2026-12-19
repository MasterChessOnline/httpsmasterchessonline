import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SponsorTournament = lazy(() => import("@/pages/SponsorTournament"));

export const Route = createFileRoute("/sponsor-a-tournament")({
  ssr: false,
  component: SponsorTournament,
});
