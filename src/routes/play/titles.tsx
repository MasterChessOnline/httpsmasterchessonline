import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Titles = lazy(() => import("@/pages/Titles"));

export const Route = createFileRoute("/play/titles")({
  ssr: false,
  component: Titles,
});
