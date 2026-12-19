import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const UtmBuilder = lazy(() => import("@/pages/UtmBuilder"));

export const Route = createFileRoute("/utm")({
  ssr: false,
  component: UtmBuilder,
});
