import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SahOnline = lazy(() => import("@/pages/SahOnline"));

export const Route = createFileRoute("/sah-online")({
  ssr: false,
  component: SahOnline,
});
