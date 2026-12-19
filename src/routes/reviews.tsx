import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Reviews = lazy(() => import("@/pages/Reviews"));

export const Route = createFileRoute("/reviews")({
  ssr: false,
  component: Reviews,
});
