import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Repertoire = lazy(() => import("@/pages/Repertoire"));

export const Route = createFileRoute("/repertoire")({
  ssr: false,
  component: Repertoire,
});
