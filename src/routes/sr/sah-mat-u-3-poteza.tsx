import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandingRoute = lazy(() => import("@/pages/SeoLandingRoute"));

export const Route = createFileRoute("/sr/sah-mat-u-3-poteza")({
  ssr: false,
  component: () => <SeoLandingRoute />,
});
