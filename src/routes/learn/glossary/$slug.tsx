import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const GlossaryTerm = lazy(() => import("@/pages/GlossaryTerm"));

export const Route = createFileRoute("/learn/glossary/$slug")({
  ssr: false,
  component: GlossaryTerm,
});
