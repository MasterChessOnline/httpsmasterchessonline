import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/resources")({
  ssr: false,
  component: () => <Navigate to="/" replace />,
});
