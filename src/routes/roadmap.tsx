import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Roadmap = lazy(() => import("@/pages/Roadmap"));

export const Route = createFileRoute("/roadmap")({
  ssr: false,
  component: Roadmap,
});
