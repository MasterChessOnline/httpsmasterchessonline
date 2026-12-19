import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Coach = lazy(() => import("@/pages/Coach"));

export const Route = createFileRoute("/coach")({
  ssr: false,
  component: Coach,
});
