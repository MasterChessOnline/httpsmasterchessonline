import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const LocationPage = lazy(() => import("@/pages/Location"));

export const Route = createFileRoute("/location")({
  ssr: false,
  component: LocationPage,
});
