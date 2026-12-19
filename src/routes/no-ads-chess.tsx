import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NoAdsChess = lazy(() => import("@/pages/NoAdsChess"));

export const Route = createFileRoute("/no-ads-chess")({
  ssr: false,
  component: NoAdsChess,
});
