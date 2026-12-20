import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Deletes the signed-in player's own account. The id comes from the verified session, never from input.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { deleteAccount } = await import("./account-deletion.server");
    await deleteAccount(context.userId);
    return { deleted: true };
  });
