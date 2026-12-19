import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { Crown, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { SHOP_ITEMS } from "@/lib/shop-data";

const HOUR = 3600;

function lastSevenDays() {
  const out: string[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/** Streak of consecutive 1-hour days ending today (or yesterday when today isn't done). Mirrors shop_token_streak in the database. */
export function tokenStreak(secondsByDay: Record<string, number>, days: string[]) {
  let i = days.length - 1;
  if ((secondsByDay[days[i]!] ?? 0) < HOUR) i--;
  let n = 0;
  while (i >= 0 && (secondsByDay[days[i]!] ?? 0) >= HOUR) { n++; i--; }
  return n;
}

export default function MasterTokenCard({ onClaimed }: { onClaimed?: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const days = lastSevenDays();

  const { data } = useQuery({
    queryKey: ["master-token", user?.id],
    enabled: !!user,
    refetchInterval: 60_000,
    queryFn: async () => {
      const [{ data: rows }, { data: claim }] = await Promise.all([
        supabase.from("shop_token_days" as any).select("day,seconds").gte("day", days[0]),
        supabase.from("shop_token_claims" as any).select("claimed_at").maybeSingle(),
      ]);
      const map: Record<string, number> = {};
      (rows as any[] | null)?.forEach((r) => (map[r.day] = r.seconds));
      return { map, claimed: !!claim };
    },
  });

  const map = data?.map ?? {};
  const streak = tokenStreak(map, days);
  const today = days[6]!;
  const todayMin = Math.floor((map[today] ?? 0) / 60);

  const claim = async () => {
    const items = SHOP_ITEMS.map((i) => ({ key: i.key, type: i.type }));
    const { data: res, error } = await supabase.rpc("claim_free_shop" as any, { p_items: items });
    const r = res as any;
    if (error || !r?.ok) {
      toast({ title: "Not yet", description: "You need 7 days in a row with 1 hour of play.", variant: "destructive" });
      return;
    }
    toast({ title: "The whole shop is yours!", description: `${r.granted} items unlocked.` });
    qc.invalidateQueries({ queryKey: ["master-token"] });
    onClaimed?.();
  };

  return (
    <section className="mb-8 rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-card to-card p-5 md:p-7 shadow-[0_0_60px_hsl(var(--primary)/0.2)]">
      <div className="flex flex-col md:flex-row md:items-center gap-5">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary/20 shadow-[0_0_40px_hsl(var(--primary)/0.5)]">
          <Crown className="h-10 w-10 text-primary" />
        </div>
        <div className="flex-1">
          <div className="text-xs font-bold uppercase tracking-widest text-primary">Master Token</div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">7 days. 7 hours. The whole shop + PGN courses. Free.</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Play at least 1 hour on each of 7 consecutive UTC days to unlock every board and piece set. Your free collection also includes original opening, tactics and endgame lessons in PGN format, compatible with ChessBase. Courses and PGN packs remain free to explore while you earn your Token. Time counts while you play games, puzzles, endgames or tournaments.
          </p>
          <div className="mt-4 grid grid-cols-7 gap-1.5 max-w-md">
            {days.map((d, idx) => {
              const done = (map[d] ?? 0) >= HOUR;
              return (
                <div key={d} className={`flex h-10 flex-col items-center justify-center rounded-lg border text-[10px] font-bold ${done ? "border-primary bg-primary/25 text-primary" : "border-border/50 bg-background/40 text-muted-foreground"}`}>
                  {done ? <Check className="h-4 w-4" /> : `D${idx + 1}`}
                </div>
              );
            })}
          </div>
        </div>
        <div className="md:w-56 shrink-0 text-center md:text-right">
          {!user ? (
            <Button asChild size="lg" className="w-full"><Link to="/signup">Sign up to start</Link></Button>
          ) : data?.claimed ? (
            <div className="font-bold text-primary">Token claimed ✓</div>
          ) : streak >= 7 ? (
            <Button size="lg" className="w-full" onClick={claim}>Claim the whole shop</Button>
          ) : (
            <>
              <div className="text-3xl font-bold">{streak}/7</div>
              <div className="text-xs text-muted-foreground">days in a row</div>
              <div className="mt-2 text-xs text-muted-foreground">Today: {Math.min(todayMin, 60)}/60 min</div>
              <Button asChild size="lg" className="mt-3 w-full"><Link to="/play">Play now</Link></Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
