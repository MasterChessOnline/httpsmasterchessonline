import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PressKit = lazy(() => import("@/pages/PressKit"));

export const Route = createFileRoute("/press-kit")({
  ssr: false,
  component: PressKit,
});
