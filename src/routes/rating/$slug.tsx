import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoAutoPage = lazy(() => import("@/pages/SeoAutoPage"));

export const Route = createFileRoute("/rating/$slug")({
  ssr: false,
  component: SeoAutoPage,
});
