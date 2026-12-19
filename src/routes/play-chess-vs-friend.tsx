import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandingRoute = lazy(() => import("@/pages/SeoLandingRoute"));

export const Route = createFileRoute("/play-chess-vs-friend")({
  ssr: false,
  component: () => <SeoLandingRoute />,
});
