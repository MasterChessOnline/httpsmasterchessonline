import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Endgames = lazy(() => import("@/pages/Endgames"));

export const Route = createFileRoute("/endgames/$drillId")({
  ssr: false,
  component: Endgames,
});
