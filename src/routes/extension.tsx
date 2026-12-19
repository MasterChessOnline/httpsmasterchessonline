import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Extension = lazy(() => import("@/pages/Extension"));

export const Route = createFileRoute("/extension")({
  ssr: false,
  component: Extension,
});
