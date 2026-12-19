import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Index = lazy(() => import("@/pages/IndexFull"));

export const Route = createFileRoute("/home")({
  ssr: false,
  component: Index,
});
