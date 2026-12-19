import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/lessons")({
  ssr: false,
  component: () => <Navigate to="/prep" replace />,
});
