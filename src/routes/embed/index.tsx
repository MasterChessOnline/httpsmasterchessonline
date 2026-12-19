import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Embed = lazy(() => import("@/pages/Embed"));

export const Route = createFileRoute("/embed/")({
  ssr: false,
  component: Embed,
});
