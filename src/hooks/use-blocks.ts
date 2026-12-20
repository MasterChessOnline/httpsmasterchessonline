import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const EMPTY: string[] = [];

/** The signed-in player's block list: who they blocked, plus block and unblock actions. */
export function useBlocks() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const queryClient = useQueryClient();
  const key = useMemo(() => ["user-blocks", userId] as const, [userId]);

  const { data } = useQuery({
    queryKey: key,
    enabled: Boolean(userId),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("user_blocks")
        .select("blocked_id")
        .eq("blocker_id", userId as string);
      if (error) throw error;
      return (rows ?? []).map((r) => r.blocked_id);
    },
  });

  const ids = data ?? EMPTY;
  const blocked = useMemo(() => new Set(ids), [ids]);

  const block = useCallback(
    async (otherId: string) => {
      if (!userId || otherId === userId) return false;
      const { error } = await supabase
        .from("user_blocks")
        .upsert({ blocker_id: userId, blocked_id: otherId }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true });
      if (error) return false;
      queryClient.setQueryData<string[]>(key, (prev) => Array.from(new Set([...(prev ?? []), otherId])));
      return true;
    },
    [userId, queryClient, key],
  );

  const unblock = useCallback(
    async (otherId: string) => {
      if (!userId) return false;
      const { error } = await supabase.from("user_blocks").delete().eq("blocker_id", userId).eq("blocked_id", otherId);
      if (error) return false;
      queryClient.setQueryData<string[]>(key, (prev) => (prev ?? []).filter((id) => id !== otherId));
      return true;
    },
    [userId, queryClient, key],
  );

  return { blocked, isBlocked: (id?: string | null) => Boolean(id && blocked.has(id)), block, unblock, signedIn: Boolean(userId), userId };
}
