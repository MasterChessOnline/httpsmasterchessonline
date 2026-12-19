import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const VukGeorgijev = lazy(() => import("@/pages/VukGeorgijev"));

export const Route = createFileRoute("/vuk-georgijev/")({
  ssr: false,
  component: VukGeorgijev,
});
