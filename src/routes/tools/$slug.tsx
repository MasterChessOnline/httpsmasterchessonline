import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ToolDetail = lazy(() => import("@/pages/ToolDetail"));

export const Route = createFileRoute("/tools/$slug")({
  ssr: false,
  component: ToolDetail,
});
