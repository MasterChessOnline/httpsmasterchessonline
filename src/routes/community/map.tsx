import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const CommunityMap = lazy(() => import("@/pages/CommunityMap"));

export const Route = createFileRoute("/community/map")({
  ssr: false,
  component: CommunityMap,
});
