import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const StyleQuiz = lazy(() => import("@/pages/StyleQuiz"));

export const Route = createFileRoute("/quiz")({
  ssr: false,
  component: StyleQuiz,
});
