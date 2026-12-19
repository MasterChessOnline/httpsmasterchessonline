import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Streamers = lazy(() => import("@/pages/Streamers"));

export const Route = createFileRoute("/streamers/")({
  ssr: false,
  component: Streamers,
});
