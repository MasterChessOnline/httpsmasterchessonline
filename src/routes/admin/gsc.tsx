import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminGsc = lazy(() => import("@/pages/AdminGsc"));

export const Route = createFileRoute("/admin/gsc")({
  ssr: false,
  component: AdminGsc,
});
