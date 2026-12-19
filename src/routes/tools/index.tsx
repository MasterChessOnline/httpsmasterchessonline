import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Tools = lazy(() => import("@/pages/Tools"));

export const Route = createFileRoute("/tools/")({
  ssr: false,
  component: Tools,
});
