import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Stats = lazy(() => import("@/pages/Stats"));

export const Route = createFileRoute("/stats")({
  ssr: false,
  component: Stats,
});
