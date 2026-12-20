import { useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "@/lib/router-compat";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface Report {
  id: string;
  reporter_id: string;
  reported_user_id: string;
  source: string;
  excerpt: string | null;
  reason: string;
  status: string;
  created_at: string;
}

/** Admin list of player reports, newest first, with "Mark handled". */
export default function AdminReports() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login");
      return;
    }
    (async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      setIsAdmin(error ? false : Boolean(data));
    })();
  }, [user, authLoading, navigate]);

  const load = useCallback(async () => {
    setFailed(false);
    const { data, error } = await supabase
      .from("content_reports")
      .select("id, reporter_id, reported_user_id, source, excerpt, reason, status, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (error) {
      setFailed(true);
      return;
    }
    const rows = (data ?? []) as Report[];
    setReports(rows);
    const ids = Array.from(new Set(rows.flatMap((r) => [r.reporter_id, r.reported_user_id])));
    if (ids.length) {
      const { data: profs } = await supabase.from("profiles").select("user_id, display_name, username").in("user_id", ids);
      setNames(Object.fromEntries((profs ?? []).map((p) => [p.user_id, p.display_name || p.username || "Player"])));
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  const resolve = async (id: string) => {
    const { error } = await supabase.from("content_reports").update({ status: "resolved" }).eq("id", id);
    if (error) {
      toast.error("Could not update the report");
      return;
    }
    setReports((prev) => (prev ?? []).map((r) => (r.id === id ? { ...r, status: "resolved" } : r)));
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Reports — MasterChess Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Navbar />
      <div className="container mx-auto max-w-3xl px-4 pt-28 pb-16 space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">Player reports</h1>
        {authLoading || isAdmin === null ? (
          <Skeleton className="h-40 w-full" />
        ) : !isAdmin ? (
          <Alert variant="destructive">
            <ShieldAlert className="h-5 w-5" />
            <AlertTitle>Admin access required</AlertTitle>
            <AlertDescription>This page is restricted to MasterChess admins.</AlertDescription>
          </Alert>
        ) : failed ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">The reports could not be loaded.</p>
            <Button onClick={() => void load()}>Try again</Button>
          </div>
        ) : reports === null ? (
          <Skeleton className="h-40 w-full" />
        ) : reports.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reports yet. Reports players send from chats, posts and profiles appear here.</p>
        ) : (
          <ul className="space-y-3">
            {reports.map((r) => (
              <li key={r.id} className="rounded-xl border border-border/50 bg-card/60 p-4 space-y-2">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold text-foreground truncate">
                      <Link to={`/profile/${r.reported_user_id}`} className="hover:underline">
                        {names[r.reported_user_id] ?? "Player"}
                      </Link>{" "}
                      <span className="font-normal text-muted-foreground">· {r.reason}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {r.source.replace(/_/g, " ")} · reported by {names[r.reporter_id] ?? "Player"} · {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>
                  {r.status === "open" ? (
                    <Button size="sm" variant="outline" onClick={() => void resolve(r.id)}>Mark handled</Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">Handled</span>
                  )}
                </div>
                {r.excerpt && <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm whitespace-pre-wrap break-words">{r.excerpt}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
