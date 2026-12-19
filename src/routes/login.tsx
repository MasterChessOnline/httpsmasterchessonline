import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Login = lazy(() => import("@/pages/Login"));

export const Route = createFileRoute("/login")({
  ssr: false,
  component: Login,
});
