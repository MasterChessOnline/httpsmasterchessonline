import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminSeoConsole = lazy(() => import("@/pages/AdminSeoConsole"));

export const Route = createFileRoute("/admin/seo-console")({
  ssr: false,
  component: AdminSeoConsole,
});
