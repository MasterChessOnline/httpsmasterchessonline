import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Grandmasters = lazy(() => import("@/pages/Grandmasters"));

export const Route = createFileRoute("/players/")({
  ssr: false,
  component: Grandmasters,
});
