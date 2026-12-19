import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Pitch = lazy(() => import("@/pages/Pitch"));

export const Route = createFileRoute("/pitch")({
  ssr: false,
  component: Pitch,
});
