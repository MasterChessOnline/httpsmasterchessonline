import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BotProfile = lazy(() => import("@/pages/BotProfile"));

export const Route = createFileRoute("/bot/$botId")({
  ssr: false,
  component: BotProfile,
});
