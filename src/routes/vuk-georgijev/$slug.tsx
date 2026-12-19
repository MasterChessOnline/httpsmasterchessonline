import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const VukGeorgijev = lazy(() => import("@/pages/VukGeorgijev"));

export const Route = createFileRoute("/vuk-georgijev/$slug")({
  ssr: false,
  component: VukGeorgijev,
});
