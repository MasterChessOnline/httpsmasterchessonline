import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AlternativeToMajorChessSites = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.AlternativeToMajorChessSites })));

export const Route = createFileRoute("/alternative-to-major-chess-sites")({
  ssr: false,
  component: AlternativeToMajorChessSites,
});
