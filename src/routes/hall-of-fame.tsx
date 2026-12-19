import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const HallOfFame = lazy(() => import("@/pages/HallOfFame"));

export const Route = createFileRoute("/hall-of-fame")({
  ssr: false,
  component: HallOfFame,
});
