import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SpinWheel = lazy(() => import("@/pages/SpinWheel"));

export const Route = createFileRoute("/spin")({
  ssr: false,
  component: SpinWheel,
});
