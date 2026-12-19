import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BotWars = lazy(() => import("@/pages/BotWars"));

export const Route = createFileRoute("/bot-wars")({
  ssr: false,
  component: BotWars,
});
