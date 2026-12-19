import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandingRoute = lazy(() => import("@/pages/SeoLandingRoute"));

export const Route = createFileRoute("/chess-for-beginners")({
  ssr: false,
  component: () => <SeoLandingRoute />,
});
