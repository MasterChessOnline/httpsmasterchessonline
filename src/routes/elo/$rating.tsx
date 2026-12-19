import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const EloDetail = lazy(() => import("@/pages/EloDetail"));

export const Route = createFileRoute("/elo/$rating")({
  ssr: false,
  component: EloDetail,
});
