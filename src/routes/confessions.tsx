import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Confessions = lazy(() => import("@/pages/Confessions"));

export const Route = createFileRoute("/confessions")({
  ssr: false,
  component: Confessions,
});
