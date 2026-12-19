import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Roast = lazy(() => import("@/pages/Roast"));

export const Route = createFileRoute("/roast/$gameId")({
  ssr: false,
  component: Roast,
});
