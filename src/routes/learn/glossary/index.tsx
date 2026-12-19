import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Glossary = lazy(() => import("@/pages/Glossary"));

export const Route = createFileRoute("/learn/glossary/")({
  ssr: false,
  component: Glossary,
});
