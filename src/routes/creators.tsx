import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/creators")({
  ssr: false,
  component: () => <Navigate to="/streamers/apply" replace />,
});
