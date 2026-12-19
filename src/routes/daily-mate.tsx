import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/daily-mate")({
  ssr: false,
  component: () => <Navigate to="/daily-puzzle" replace />,
});
