import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Missions = lazy(() => import("@/pages/Missions"));

export const Route = createFileRoute("/missions")({
  ssr: false,
  component: Missions,
});
