import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const MapsRedirect = lazy(() => import("@/pages/MapsRedirect"));

export const Route = createFileRoute("/maps")({
  ssr: false,
  component: MapsRedirect,
});
