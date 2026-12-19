import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Chests = lazy(() => import("@/pages/Chests"));

export const Route = createFileRoute("/chests")({
  ssr: false,
  component: Chests,
});
