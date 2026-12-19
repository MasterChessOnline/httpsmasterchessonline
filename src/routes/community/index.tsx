import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Community = lazy(() => import("@/pages/Community"));

export const Route = createFileRoute("/community/")({
  ssr: false,
  component: Community,
});
