import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBlocks } from "@/hooks/use-blocks";
import { Button } from "@/components/ui/button";

/** Settings list of the players you blocked, each with Unblock. */
export default function BlockedPlayers() {
  const { blocked, unblock, signedIn } = useBlocks();
  const ids = Array.from(blocked).sort();

  const { data: names } = useQuery({
    queryKey: ["blocked-player-names", ids],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("user_id, display_name, username").in("user_id", ids);
      return new Map((data ?? []).map((p) => [p.user_id, p.display_name || p.username || "Player"]));
    },
  });

  if (!signedIn) return null;
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground">Blocked players</p>
      {ids.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          You have not blocked anyone. To block someone, open the menu next to their message, post or profile.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {ids.map((id) => (
            <li key={id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border/50 px-3 py-2">
              <span className="truncate text-sm text-foreground">{names?.get(id) ?? "Player"}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const ok = await unblock(id);
                  if (ok) toast.success("Player unblocked");
                  else toast.error("Could not unblock. Try again.");
                }}
              >
                Unblock
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
