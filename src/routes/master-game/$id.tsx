import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const MasterGameView = lazy(() => import("@/pages/MasterGameView"));

export const Route = createFileRoute("/master-game/$id")({
  ssr: false,
  component: MasterGameView,
});
