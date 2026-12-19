import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Tv = lazy(() => import("@/pages/Tv"));

export const Route = createFileRoute("/tv")({
  ssr: false,
  component: Tv,
});
