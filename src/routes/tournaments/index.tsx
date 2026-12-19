import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Tournaments = lazy(() => import("@/pages/Tournaments"));

export const Route = createFileRoute("/tournaments/")({
  ssr: false,
  component: Tournaments,
});
