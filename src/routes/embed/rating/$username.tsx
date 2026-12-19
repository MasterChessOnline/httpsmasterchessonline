import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const EmbedRating = lazy(() => import("@/pages/EmbedRating"));

export const Route = createFileRoute("/embed/rating/$username")({
  ssr: false,
  component: EmbedRating,
});
