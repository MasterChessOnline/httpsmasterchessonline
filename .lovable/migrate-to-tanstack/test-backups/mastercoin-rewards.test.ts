import { describe, it, expect } from "vitest";
import { supabase } from "@/integrations/supabase/client";

// Exercise the live, pure server calculation rather than a client-side copy.
describe("MasterCoins server reward values", () => {
  const cases = [
    { result: "win", mine: 1200, opponent: 1200, mode: "online", expected: 30, rule: "similar-rated win pays 30 MC" },
    { result: "win", mine: 1200, opponent: 1500, mode: "online", expected: 45, rule: "stronger-opponent win pays 45 MC" },
    { result: "win", mine: 1200, opponent: 900, mode: "online", expected: 20, rule: "weaker-opponent win pays 20 MC" },
    { result: "draw", mine: 1200, opponent: 1200, mode: "online", expected: 15, rule: "draw pays 15 MC" },
    { result: "loss", mine: 1200, opponent: 1200, mode: "online", expected: 5, rule: "loss pays 5 MC" },
    { result: "win", mine: 1200, opponent: 600, mode: "bot", expected: 10, rule: "easy verified bot win is reduced to 10 MC" },
  ];
  for (const test of cases) it(test.rule, async () => {
    const { data, error } = await supabase.rpc("mastercoin_reward", { p_result: test.result, p_player_rating: test.mine, p_opponent_rating: test.opponent, p_mode: test.mode });
    expect(error).toBeNull(); expect(data).toBe(test.expected);
  }, 15000);
});