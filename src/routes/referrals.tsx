import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Referrals = lazy(() => import("@/pages/Referrals"));

export const Route = createFileRoute("/referrals")({
  ssr: false,
  component: Referrals,
});
