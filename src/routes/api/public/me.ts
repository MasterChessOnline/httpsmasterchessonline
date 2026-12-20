import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { tokenStreak } from "@/lib/token-streak";

const Me = z.object({
  name: z.string(),
  rating: z.number(),
  botRating: z.number(),
  gamesPlayed: z.number(),
  gamesWon: z.number(),
  masterCoins: z.number(),
  tokenDays: z.number(),
  tokenSecondsToday: z.number(),
});

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        summary: "The signed-in player's own profile and Master Token progress.",
        output: Me,
        handler: async ({ supabase, userId }) => {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("display_name, username, rating, bot_rating, games_played, games_won, master_coins")
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          if (!profile) throw apiError(404, "Profile not found");

          const today = new Date().toISOString().slice(0, 10);
          const since = new Date(Date.now() - 8 * 86400000).toISOString().slice(0, 10);
          const { data: days, error: daysError } = await supabase
            .from("shop_token_days")
            .select("day, seconds")
            .eq("user_id", userId)
            .gte("day", since)
            .order("day", { ascending: false });
          if (daysError) throw daysError;

          return {
            name: profile.display_name ?? profile.username ?? "Player",
            rating: profile.rating,
            botRating: profile.bot_rating,
            gamesPlayed: profile.games_played,
            gamesWon: profile.games_won,
            masterCoins: profile.master_coins,
            tokenDays: tokenStreak(days ?? [], today),
            tokenSecondsToday: days?.find((entry) => entry.day === today)?.seconds ?? 0,
          };
        },
      }),
    ),
  },
});
