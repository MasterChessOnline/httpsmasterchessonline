import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const LearnArticle = lazy(() => import("@/pages/LearnArticle"));

export const Route = createFileRoute("/blog/$slug")({
  ssr: false,
  component: LearnArticle,
});
