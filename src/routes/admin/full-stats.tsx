import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminFullStats = lazy(() => import("@/pages/AdminFullStats"));

export const Route = createFileRoute("/admin/full-stats")({
  ssr: false,
  component: AdminFullStats,
});
