import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Index = lazy(() => import("@/pages/IndexFull"));

export const Route = createFileRoute("/homepage")({
  ssr: false,
  component: Index,
});
