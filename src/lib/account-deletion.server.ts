// Permanently deletes one account: uploaded avatar files, personal rows, then the sign-in itself.
// Callers must have verified that userId is the signed-in caller.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function deleteAccount(userId: string): Promise<void> {
  const { data: files, error: listError } = await supabaseAdmin.storage.from("avatars").list(userId, { limit: 1000 });
  if (listError) throw listError;
  if (files && files.length > 0) {
    const { error: removeError } = await supabaseAdmin.storage
      .from("avatars")
      .remove(files.map((file) => `${userId}/${file.name}`));
    if (removeError) throw removeError;
  }

  const { error: dataError } = await supabaseAdmin.rpc("delete_account_data", { _user_id: userId });
  if (dataError) throw dataError;

  // Removes the sign-in; the profile and the remaining owned rows go with it.
  const { error: userError } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (userError) throw userError;
}
