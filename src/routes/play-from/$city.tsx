import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PlayFromCity = lazy(() => import("@/pages/PlayFromCity"));

export const Route = createFileRoute("/play-from/$city")({
  ssr: false,
  component: PlayFromCity,
});
