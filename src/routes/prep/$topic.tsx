import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PrepScout = lazy(() => import("@/pages/PrepScout"));

export const Route = createFileRoute("/prep/$topic")({
  ssr: false,
  component: PrepScout,
});
