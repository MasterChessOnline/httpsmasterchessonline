import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Lobby = lazy(() => import("@/pages/Lobby"));

export const Route = createFileRoute("/lobby")({
  ssr: false,
  component: Lobby,
});
