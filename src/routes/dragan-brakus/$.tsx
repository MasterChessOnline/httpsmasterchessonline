import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/dragan-brakus/$")({
  ssr: false,
  component: () => <Navigate to="/tournaments" replace />,
});
