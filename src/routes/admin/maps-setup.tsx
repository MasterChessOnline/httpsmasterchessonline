import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminMapsSetup = lazy(() => import("@/pages/AdminMapsSetup"));

export const Route = createFileRoute("/admin/maps-setup")({
  ssr: false,
  component: AdminMapsSetup,
});
