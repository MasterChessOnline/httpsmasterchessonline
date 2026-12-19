import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Spectate = lazy(() => import("@/pages/Spectate"));

export const Route = createFileRoute("/spectate")({
  ssr: false,
  component: Spectate,
});
