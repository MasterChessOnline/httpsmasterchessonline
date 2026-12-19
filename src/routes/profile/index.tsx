import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ProfileRedirect = lazy(() => import("@/pages/ProfileRedirect"));

export const Route = createFileRoute("/profile/")({
  ssr: false,
  component: ProfileRedirect,
});
