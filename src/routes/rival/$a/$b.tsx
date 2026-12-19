import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Rival = lazy(() => import("@/pages/Rival"));

export const Route = createFileRoute("/rival/$a/$b")({
  ssr: false,
  component: Rival,
});
