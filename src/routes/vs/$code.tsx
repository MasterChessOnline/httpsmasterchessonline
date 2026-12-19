import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const ChallengeLink = lazy(() => import("@/pages/ChallengeLink"));

export const Route = createFileRoute("/vs/$code")({
  ssr: false,
  component: ChallengeLink,
});
