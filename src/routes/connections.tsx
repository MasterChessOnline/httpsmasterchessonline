import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Connections = lazy(() => import("@/pages/Connections"));

export const Route = createFileRoute("/connections")({
  ssr: false,
  component: Connections,
});
