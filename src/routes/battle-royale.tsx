import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BattleRoyale = lazy(() => import("@/pages/BattleRoyale"));

export const Route = createFileRoute("/battle-royale")({
  ssr: false,
  component: BattleRoyale,
});
