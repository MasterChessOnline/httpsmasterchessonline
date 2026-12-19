import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Rivals = lazy(() => import("@/pages/Rivals"));

export const Route = createFileRoute("/rivals")({
  ssr: false,
  component: Rivals,
});
