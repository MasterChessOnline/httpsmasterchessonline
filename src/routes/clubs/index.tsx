import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Clubs = lazy(() => import("@/pages/Clubs"));

export const Route = createFileRoute("/clubs/")({
  ssr: false,
  component: Clubs,
});
