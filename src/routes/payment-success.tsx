import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PaymentSuccess = lazy(() => import("@/pages/PaymentSuccess"));

export const Route = createFileRoute("/payment-success")({
  ssr: false,
  component: PaymentSuccess,
});
