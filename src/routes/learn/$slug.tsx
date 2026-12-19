import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const LearnArticle = lazy(() => import("@/pages/LearnArticle"));

export const Route = createFileRoute("/learn/$slug")({
  ssr: false,
  component: LearnArticle,
});
