import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";
import AdLandingPending from "@/components/app/AdLandingPending";

const IgLanding = lazy(() => import("@/pages/IgLanding"));

export const Route = createFileRoute("/start")({
  ssr: false,
  pendingComponent: AdLandingPending,
  component: IgLanding,
});
