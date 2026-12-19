import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoStatus = lazy(() => import("@/pages/SeoStatus"));

export const Route = createFileRoute("/admin/seo-status")({
  ssr: false,
  component: SeoStatus,
});
