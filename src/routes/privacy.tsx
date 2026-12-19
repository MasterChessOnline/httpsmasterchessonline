import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Privacy = lazy(() => import("@/pages/Privacy"));

export const Route = createFileRoute("/privacy")({
  ssr: false,
  component: Privacy,
});
