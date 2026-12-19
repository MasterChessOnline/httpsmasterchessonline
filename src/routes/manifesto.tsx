import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Manifesto = lazy(() => import("@/pages/Manifesto"));

export const Route = createFileRoute("/manifesto")({
  ssr: false,
  component: Manifesto,
});
