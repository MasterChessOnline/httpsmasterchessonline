import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Brag = lazy(() => import("@/pages/Brag"));

export const Route = createFileRoute("/brag/$username")({
  ssr: false,
  component: Brag,
});
