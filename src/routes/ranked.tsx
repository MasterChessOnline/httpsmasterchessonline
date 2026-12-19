import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Ranked = lazy(() => import("@/pages/Ranked"));

export const Route = createFileRoute("/ranked")({
  ssr: false,
  component: Ranked,
});
