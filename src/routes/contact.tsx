import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const Contact = lazy(() => import("@/pages/Contact"));

export const Route = createFileRoute("/contact")({
  ssr: false,
  component: Contact,
});
