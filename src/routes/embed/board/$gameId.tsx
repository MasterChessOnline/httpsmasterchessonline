import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const EmbedBoard = lazy(() => import("@/pages/EmbedBoard"));

export const Route = createFileRoute("/embed/board/$gameId")({
  ssr: false,
  component: EmbedBoard,
});
