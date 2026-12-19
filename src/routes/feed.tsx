import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Feed = lazy(() => import("@/pages/Feed"));

export const Route = createFileRoute("/feed")({
  ssr: false,
  component: Feed,
});
