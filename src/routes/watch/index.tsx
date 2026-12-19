import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Watch = lazy(() => import("@/pages/Watch"));

export const Route = createFileRoute("/watch/")({
  ssr: false,
  component: Watch,
});
