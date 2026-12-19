import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NikolaSakotic = lazy(() => import("@/pages/NikolaSakotic"));

export const Route = createFileRoute("/authors/nikola-sakotic")({
  ssr: false,
  component: NikolaSakotic,
});
