import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const DiscordHub = lazy(() => import("@/pages/DiscordHub"));

export const Route = createFileRoute("/discord")({
  ssr: false,
  component: DiscordHub,
});
