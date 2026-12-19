import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const AdminTournament = lazy(() => import("@/pages/AdminTournament"));

export const Route = createFileRoute("/admin/tournaments/$id")({
  ssr: false,
  component: AdminTournament,
});
