import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminPartners = lazy(() => import("@/pages/AdminPartners"));

export const Route = createFileRoute("/admin/partners")({
  ssr: false,
  component: AdminPartners,
});
