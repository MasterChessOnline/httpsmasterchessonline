import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Open = lazy(() => import("@/pages/Open"));

export const Route = createFileRoute("/open")({
  ssr: false,
  component: Open,
});
