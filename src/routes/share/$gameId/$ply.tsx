import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ShareMoment = lazy(() => import("@/pages/ShareMoment"));

export const Route = createFileRoute("/share/$gameId/$ply")({
  ssr: false,
  component: ShareMoment,
});
