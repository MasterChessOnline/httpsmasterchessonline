import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BattlePass = lazy(() => import("@/pages/BattlePass"));

export const Route = createFileRoute("/battle-pass")({
  ssr: false,
  component: BattlePass,
});
