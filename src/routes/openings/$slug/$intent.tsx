import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const OpeningIntentPage = lazy(() => import("@/pages/OpeningIntentPage"));

export const Route = createFileRoute("/openings/$slug/$intent")({
  ssr: false,
  component: OpeningIntentPage,
});
