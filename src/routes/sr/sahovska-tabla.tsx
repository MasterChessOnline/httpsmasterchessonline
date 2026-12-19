import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandingRoute = lazy(() => import("@/pages/SeoLandingRoute"));

export const Route = createFileRoute("/sr/sahovska-tabla")({
  ssr: false,
  component: () => <SeoLandingRoute />,
});
