import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const GrandmasterDetail = lazy(() => import("@/pages/GrandmasterDetail"));

export const Route = createFileRoute("/players/$slug")({
  ssr: false,
  component: GrandmasterDetail,
});
