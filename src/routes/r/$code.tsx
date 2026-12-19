import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AffiliateRedirect = lazy(() => import("@/pages/AffiliateRedirect"));

export const Route = createFileRoute("/r/$code")({
  ssr: false,
  component: AffiliateRedirect,
});
