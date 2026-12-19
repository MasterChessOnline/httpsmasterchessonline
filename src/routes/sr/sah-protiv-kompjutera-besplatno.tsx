import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandingRoute = lazy(() => import("@/pages/SeoLandingRoute"));

export const Route = createFileRoute("/sr/sah-protiv-kompjutera-besplatno")({
  ssr: false,
  component: () => <SeoLandingRoute />,
});
