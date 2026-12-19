import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Play = lazy(() => import("@/pages/Play"));

export const Route = createFileRoute("/play/")({
  ssr: false,
  component: Play,
});
