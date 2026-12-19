import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Beta = lazy(() => import("@/pages/Beta"));

export const Route = createFileRoute("/beta")({
  ssr: false,
  component: Beta,
});
