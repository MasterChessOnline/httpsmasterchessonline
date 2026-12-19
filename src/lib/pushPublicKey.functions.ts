// Returns the VAPID public key so the frontend can subscribe to Web Push.
// The public key is safe to expose; the private key stays on the server.
import { createServerFn } from "@tanstack/react-start";

export const pushPublicKey = createServerFn({ method: "GET" }).handler(async () => {
  return { publicKey: process.env["VAPID_PUBLIC_KEY"] ?? "" };
});
