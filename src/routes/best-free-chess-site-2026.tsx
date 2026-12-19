import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const BestFreeChessSite2026 = lazy(() => import("@/pages/seo-landings").then((m) => ({ default: m.BestFreeChessSite2026 })));

export const Route = createFileRoute("/best-free-chess-site-2026")({
  ssr: false,
  component: BestFreeChessSite2026,
});
