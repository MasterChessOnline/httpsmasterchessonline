import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Topics = lazy(() => import("@/pages/Topics"));

export const Route = createFileRoute("/topics")({
  ssr: false,
  component: Topics,
});
