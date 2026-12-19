import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const IgBonus = lazy(() => import("@/pages/IgBonus"));

export const Route = createFileRoute("/ig-bonus")({
  ssr: false,
  component: IgBonus,
});
