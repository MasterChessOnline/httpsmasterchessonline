import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BuiltByAKid = lazy(() => import("@/pages/BuiltByAKid"));

export const Route = createFileRoute("/built-by-a-kid")({
  ssr: false,
  component: BuiltByAKid,
});
