import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminHealth = lazy(() => import("@/pages/AdminHealth"));

export const Route = createFileRoute("/admin/health")({
  ssr: false,
  component: AdminHealth,
});
