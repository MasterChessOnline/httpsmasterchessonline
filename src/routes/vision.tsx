import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Vision = lazy(() => import("@/pages/Vision"));

export const Route = createFileRoute("/vision")({
  ssr: false,
  component: Vision,
});
