import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Shop = lazy(() => import("@/pages/Shop"));

export const Route = createFileRoute("/shop")({
  ssr: false,
  component: Shop,
});
