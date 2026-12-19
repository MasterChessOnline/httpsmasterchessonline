import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminGrowthHub = lazy(() => import("@/pages/AdminGrowthHub"));

export const Route = createFileRoute("/admin/growth-hub")({
  ssr: false,
  component: AdminGrowthHub,
});
