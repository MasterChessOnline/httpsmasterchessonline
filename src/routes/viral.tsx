import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Viral = lazy(() => import("@/pages/Viral"));

export const Route = createFileRoute("/viral")({
  ssr: false,
  component: Viral,
});
