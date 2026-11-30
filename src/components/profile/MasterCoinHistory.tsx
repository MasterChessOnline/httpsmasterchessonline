import { useQuery } from "@tanstack/react-query";
import { Coins, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCoinBalance } from "@/hooks/use-coin-balance";
import { Button } from "@/components/ui/button";

export default function MasterCoinHistory({ userId }: { userId: string }) {
  const { balance } = useCoinBalance();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["mastercoin-history", userId, balance],
    queryFn: async () => {
      const { data, error } = await supabase.from("mastercoin_transactions").select("id,source,outcome,description,amount,balance_after,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(30);
      if (error) throw error;
      return data;
    },
  });
  return <section aria-labelledby="coin-history-title" className="border-y border-border py-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id="coin-history-title" className="flex items-center gap-2 font-display text-xl font-bold"><Coins className="h-5 w-5 text-primary" />MasterCoins history</h2><span className="font-bold tabular-nums text-primary">{balance?.toLocaleString() ?? "—"} MC</span></div>
    {isLoading ? <p className="text-sm text-muted-foreground">Loading history…</p> : isError ? <div role="alert" className="flex items-center gap-3 text-sm">History couldn't be loaded.<Button variant="outline" size="sm" onClick={() => { void refetch(); }}>Try again</Button></div> : !data?.length ? <p className="text-sm text-muted-foreground">Your next eligible game or shop purchase will appear here. Earlier transactions aren't included.</p> : <ul className="divide-y divide-border">{data.map(row => <li key={row.id} className="flex items-center gap-3 py-3">
      {row.amount > 0 ? <ArrowDownLeft className="h-4 w-4 shrink-0 text-secondary" /> : <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
      <div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{row.source === "online" ? `Online game · ${row.outcome}` : row.source === "bot" ? `Bot game · ${row.outcome}` : row.description.split("_").join(" ")}</p><p className="text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString()} · Balance {row.balance_after.toLocaleString()} MC</p></div><span className={`shrink-0 text-sm font-bold tabular-nums ${row.amount > 0 ? "text-primary" : "text-muted-foreground"}`}>{row.amount > 0 ? "+" : ""}{row.amount} MC</span>
    </li>)}</ul>}
  </section>;
}