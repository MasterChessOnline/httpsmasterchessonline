import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Study = lazy(() => import("@/pages/Study"));

export const Route = createFileRoute("/study/$id")({
  ssr: false,
  component: Study,
});
