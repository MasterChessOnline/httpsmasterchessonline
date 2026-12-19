import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DevOnlineSim = lazy(() => import("@/pages/DevOnlineSim"));

export const Route = createFileRoute("/dev/online-sim")({
  ssr: false,
  component: DevOnlineSim,
});
