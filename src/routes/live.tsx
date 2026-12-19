import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const StreamHub = lazy(() => import("@/pages/StreamHub"));

export const Route = createFileRoute("/live")({
  ssr: false,
  component: StreamHub,
});
