import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Supporter = lazy(() => import("@/pages/Supporter"));

export const Route = createFileRoute("/supporter")({
  ssr: false,
  component: Supporter,
});
