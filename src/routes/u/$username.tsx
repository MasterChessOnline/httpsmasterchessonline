import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PublicPlayer = lazy(() => import("@/pages/PublicPlayer"));

export const Route = createFileRoute("/u/$username")({
  ssr: false,
  component: PublicPlayer,
});
