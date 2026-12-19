import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const FamousGameDetail = lazy(() => import("@/pages/FamousGameDetail"));

export const Route = createFileRoute("/famous-games/$slug")({
  ssr: false,
  component: FamousGameDetail,
});
