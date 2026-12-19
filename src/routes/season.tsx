import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeasonHub = lazy(() => import("@/pages/SeasonHub"));

export const Route = createFileRoute("/season")({
  ssr: false,
  component: SeasonHub,
});
