import { describe, it, expect } from "vitest";
import { tokenStreak } from "@/components/shop/MasterTokenCard";

const days = ["d1","d2","d3","d4","d5","d6","d7"];
const full = (n: string[]) => Object.fromEntries(n.map((d) => [d, 3600]));

describe("Master Token 7-day rule", () => {
  it("7 days with 1 hour each unlocks", () => expect(tokenStreak(full(days), days)).toBe(7));
  it("a missed day breaks the streak", () => {
    const m = full(days); m["d3"] = 3599;
    expect(tokenStreak(m, days)).toBe(4);
  });
  it("today not finished yet keeps yesterday's streak", () => {
    const m = full(days.slice(0, 6)); m["d7"] = 600;
    expect(tokenStreak(m, days)).toBe(6);
  });
});
