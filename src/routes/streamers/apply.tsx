import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const StreamerApply = lazy(() => import("@/pages/StreamerApply"));

export const Route = createFileRoute("/streamers/apply")({
  ssr: false,
  component: StreamerApply,
});
