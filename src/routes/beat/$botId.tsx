import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BeatBotLanding = lazy(() => import("@/pages/BeatBotLanding"));

export const Route = createFileRoute("/beat/$botId")({
  ssr: false,
  component: BeatBotLanding,
});
