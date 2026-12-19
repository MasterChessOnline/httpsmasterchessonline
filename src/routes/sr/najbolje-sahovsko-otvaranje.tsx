import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandingRoute = lazy(() => import("@/pages/SeoLandingRoute"));

export const Route = createFileRoute("/sr/najbolje-sahovsko-otvaranje")({
  ssr: false,
  component: () => <SeoLandingRoute />,
});
