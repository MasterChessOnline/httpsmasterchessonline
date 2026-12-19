import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Chat = lazy(() => import("@/pages/Chat"));

export const Route = createFileRoute("/chat")({
  ssr: false,
  component: Chat,
});
