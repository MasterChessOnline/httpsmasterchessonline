import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAccount",
        summary: "Permanently deletes the signed-in player's own account and personal data.",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ userId }) => {
          const { deleteAccount } = await import("@/lib/account-deletion.server");
          await deleteAccount(userId);
          return { deleted: true };
        },
      }),
    ),
  },
});
