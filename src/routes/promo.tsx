import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Promo = lazy(() => import("@/pages/Promo"));

export const Route = createFileRoute("/promo")({
  ssr: false,
  component: Promo,
});
