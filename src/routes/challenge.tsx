import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Challenge = lazy(() => import("@/pages/Challenge"));

export const Route = createFileRoute("/challenge")({
  ssr: false,
  component: Challenge,
});
