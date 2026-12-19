import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const OpeningGuidesIndex = lazy(() => import("@/pages/OpeningGuidesIndex"));

export const Route = createFileRoute("/opening-guides")({
  ssr: false,
  component: OpeningGuidesIndex,
});
