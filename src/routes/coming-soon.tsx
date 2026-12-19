import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ComingSoon = lazy(() => import("@/pages/ComingSoon"));

export const Route = createFileRoute("/coming-soon")({
  ssr: false,
  component: ComingSoon,
});
