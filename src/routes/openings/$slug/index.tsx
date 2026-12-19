import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const OpeningLanding = lazy(() => import("@/pages/OpeningLanding"));

export const Route = createFileRoute("/openings/$slug/")({
  ssr: false,
  component: OpeningLanding,
});
