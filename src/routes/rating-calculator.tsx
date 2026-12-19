import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const RatingCalculator = lazy(() => import("@/pages/RatingCalculator"));

export const Route = createFileRoute("/rating-calculator")({
  ssr: false,
  component: RatingCalculator,
});
