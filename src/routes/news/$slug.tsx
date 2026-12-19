import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NewsItem = lazy(() => import("@/pages/NewsItem"));

export const Route = createFileRoute("/news/$slug")({
  ssr: false,
  component: NewsItem,
});
