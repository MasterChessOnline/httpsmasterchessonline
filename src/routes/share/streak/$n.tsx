import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ShareStreak = lazy(() => import("@/pages/ShareStreak"));

export const Route = createFileRoute("/share/streak/$n")({
  ssr: false,
  component: ShareStreak,
});
