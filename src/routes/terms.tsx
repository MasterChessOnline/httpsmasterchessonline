import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Terms = lazy(() => import("@/pages/Terms"));

export const Route = createFileRoute("/terms")({
  ssr: false,
  component: Terms,
});
