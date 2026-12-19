import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const EloLanding = lazy(() => import("@/pages/EloLanding"));

export const Route = createFileRoute("/elo/")({
  ssr: false,
  component: EloLanding,
});
