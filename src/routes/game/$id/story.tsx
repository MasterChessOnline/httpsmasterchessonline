import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const MatchStory = lazy(() => import("@/pages/MatchStory"));

export const Route = createFileRoute("/game/$id/story")({
  ssr: false,
  component: MatchStory,
});
