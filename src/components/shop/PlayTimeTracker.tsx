import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/** Pages where time counts toward the Master Token (actually playing chess). */
const PLAY_PATHS = ["/play", "/game", "/puzzles", "/endgames", "/tournaments", "/beat"];

export function isPlayPath(path: string) {
  return PLAY_PATHS.some((p) => path === p || path.startsWith(p + "/"));
}

/** Sends one "minute played" ping per minute while a signed-in user is on a play page with the tab visible. */
export default function PlayTimeTracker() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!user || !isPlayPath(pathname)) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      supabase.rpc("log_play_minute" as any).then(() => {});
    }, 60_000);
    return () => window.clearInterval(id);
  }, [user, pathname]);
  return null;
}
