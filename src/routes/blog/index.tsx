import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Blog = lazy(() => import("@/pages/Blog"));

export const Route = createFileRoute("/blog/")({
  ssr: false,
  component: Blog,
});
