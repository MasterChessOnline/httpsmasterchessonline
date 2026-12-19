import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const InviteRedirect = lazy(() => import("@/pages/InviteRedirect"));

export const Route = createFileRoute("/i/$code")({
  ssr: false,
  component: InviteRedirect,
});
