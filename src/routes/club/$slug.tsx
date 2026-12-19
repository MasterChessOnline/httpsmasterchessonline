import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PublicClub = lazy(() => import("@/pages/PublicClub"));

export const Route = createFileRoute("/club/$slug")({
  ssr: false,
  component: PublicClub,
});
