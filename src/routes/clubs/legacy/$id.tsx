import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ClubDetail = lazy(() => import("@/pages/ClubDetail"));

export const Route = createFileRoute("/clubs/legacy/$id")({
  ssr: false,
  component: ClubDetail,
});
