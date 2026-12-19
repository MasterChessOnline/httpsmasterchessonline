import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NikolaSakotic = lazy(() => import("@/pages/NikolaSakotic"));

export const Route = createFileRoute("/nikola-sakotic")({
  ssr: false,
  component: NikolaSakotic,
});
