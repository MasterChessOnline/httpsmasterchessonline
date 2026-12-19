import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Guide = lazy(() => import("@/pages/Guide"));

export const Route = createFileRoute("/guide/$slug")({
  ssr: false,
  component: Guide,
});
