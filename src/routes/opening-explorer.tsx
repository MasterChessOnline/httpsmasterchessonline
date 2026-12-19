import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const OpeningExplorer = lazy(() => import("@/pages/OpeningExplorer"));

export const Route = createFileRoute("/opening-explorer")({
  ssr: false,
  component: OpeningExplorer,
});
