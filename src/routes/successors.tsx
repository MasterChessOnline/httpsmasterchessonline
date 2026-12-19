import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Successors = lazy(() => import("@/pages/Successors"));

export const Route = createFileRoute("/successors")({
  ssr: false,
  component: Successors,
});
