import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Friends = lazy(() => import("@/pages/Friends"));

export const Route = createFileRoute("/friends")({
  ssr: false,
  component: Friends,
});
