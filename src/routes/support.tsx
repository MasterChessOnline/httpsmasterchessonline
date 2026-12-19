import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/support")({
  ssr: false,
  component: () => <Navigate to="/supporter" replace />,
});
