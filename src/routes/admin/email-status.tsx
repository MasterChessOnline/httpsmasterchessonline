import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminEmailStatus = lazy(() => import("@/pages/AdminEmailStatus"));

export const Route = createFileRoute("/admin/email-status")({
  ssr: false,
  component: AdminEmailStatus,
});
