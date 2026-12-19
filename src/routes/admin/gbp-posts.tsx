import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminGbpPosts = lazy(() => import("@/pages/AdminGbpPosts"));

export const Route = createFileRoute("/admin/gbp-posts")({
  ssr: false,
  component: AdminGbpPosts,
});
