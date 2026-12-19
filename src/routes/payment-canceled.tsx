import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const PaymentCanceled = lazy(() => import("@/pages/PaymentCanceled"));

export const Route = createFileRoute("/payment-canceled")({
  ssr: false,
  component: PaymentCanceled,
});
