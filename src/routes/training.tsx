import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Training = lazy(() => import("@/pages/Training"));

export const Route = createFileRoute("/training")({
  ssr: false,
  component: Training,
});
