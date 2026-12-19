import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PlayLikeGM = lazy(() => import("@/pages/PlayLikeGM"));

export const Route = createFileRoute("/play-like-gm")({
  ssr: false,
  component: PlayLikeGM,
});
