import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Changelog = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.Changelog })));

export const Route = createFileRoute("/changelog")({
  ssr: false,
  component: Changelog,
});
