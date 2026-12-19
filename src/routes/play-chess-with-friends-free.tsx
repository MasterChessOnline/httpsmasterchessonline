import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SeoLandings = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.PlayChessWithFriendsFree })));

export const Route = createFileRoute("/play-chess-with-friends-free")({
  ssr: false,
  component: SeoLandings,
});
