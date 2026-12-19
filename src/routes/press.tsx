import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Press = lazy(() => import("@/pages/Press"));

export const Route = createFileRoute("/press")({
  ssr: false,
  component: Press,
});
