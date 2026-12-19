import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const RateMasterChess = lazy(() => import("@/pages/RateMasterChess"));

export const Route = createFileRoute("/rate-masterchess")({
  ssr: false,
  component: RateMasterChess,
});
