import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Signup = lazy(() => import("@/pages/Signup"));

export const Route = createFileRoute("/signup")({
  ssr: false,
  component: Signup,
});
