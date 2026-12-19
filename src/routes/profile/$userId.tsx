import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Profile = lazy(() => import("@/pages/Profile"));

export const Route = createFileRoute("/profile/$userId")({
  ssr: false,
  component: Profile,
});
