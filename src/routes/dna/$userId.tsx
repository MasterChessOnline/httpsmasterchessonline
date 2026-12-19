import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChessDna = lazy(() => import("@/pages/ChessDna"));

export const Route = createFileRoute("/dna/$userId")({
  ssr: false,
  component: ChessDna,
});
