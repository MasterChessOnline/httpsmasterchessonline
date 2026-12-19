import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Guides = lazy(() => import("@/pages/Guides"));

export const Route = createFileRoute("/guides")({
  ssr: false,
  component: Guides,
});
