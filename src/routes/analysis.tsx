import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Analysis = lazy(() => import("@/pages/Analysis"));

export const Route = createFileRoute("/analysis")({
  ssr: false,
  component: Analysis,
});
