import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NewsSubmit = lazy(() => import("@/pages/NewsSubmit"));

export const Route = createFileRoute("/news/submit")({
  ssr: false,
  component: NewsSubmit,
});
