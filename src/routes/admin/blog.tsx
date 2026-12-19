import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminBlog = lazy(() => import("@/pages/AdminBlog"));

export const Route = createFileRoute("/admin/blog")({
  ssr: false,
  component: AdminBlog,
});
