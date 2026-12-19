import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const WhyMasterChess = lazy(() => import("@/pages/WhyMasterChess"));

export const Route = createFileRoute("/why-masterchess")({
  ssr: false,
  component: WhyMasterChess,
});
