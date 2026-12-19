import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const StoryMode = lazy(() => import("@/pages/StoryMode"));

export const Route = createFileRoute("/story")({
  ssr: false,
  component: StoryMode,
});
