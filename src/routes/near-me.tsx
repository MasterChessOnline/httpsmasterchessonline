import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NearMe = lazy(() => import("@/pages/NearMe"));

export const Route = createFileRoute("/near-me")({
  ssr: false,
  component: NearMe,
});
