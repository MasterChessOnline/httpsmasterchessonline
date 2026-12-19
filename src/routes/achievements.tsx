import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Achievements = lazy(() => import("@/pages/Achievements"));

export const Route = createFileRoute("/achievements")({
  ssr: false,
  component: Achievements,
});
