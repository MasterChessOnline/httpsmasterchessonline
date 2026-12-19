import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const NikolaVsNiemann = lazy(() => import("@/pages/NikolaVsNiemann"));

export const Route = createFileRoute("/news/nikola-vs-niemann-belgrade")({
  ssr: false,
  component: NikolaVsNiemann,
});
