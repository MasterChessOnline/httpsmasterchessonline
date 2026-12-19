import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminChessResults = lazy(() => import("@/pages/AdminChessResults"));

export const Route = createFileRoute("/admin/chess-results")({
  ssr: false,
  component: AdminChessResults,
});
