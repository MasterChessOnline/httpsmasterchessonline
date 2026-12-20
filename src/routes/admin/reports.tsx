import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminReports = lazy(() => import("@/pages/AdminReports"));

export const Route = createFileRoute("/admin/reports")({
  ssr: false,
  component: AdminReports,
});
