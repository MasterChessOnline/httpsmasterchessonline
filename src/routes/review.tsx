import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ReviewRedirect = lazy(() => import("@/pages/ReviewRedirect"));

export const Route = createFileRoute("/review")({
  ssr: false,
  component: ReviewRedirect,
});
