import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ClubIdRedirect = lazy(() => import("@/pages/ClubIdRedirect"));

export const Route = createFileRoute("/clubs/$id")({
  ssr: false,
  component: ClubIdRedirect,
});
