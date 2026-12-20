import { describe, expect, it } from "vitest";

import { tokenStreak } from "@/lib/token-streak";

describe("Master Token streak shown in the phone app", () => {
  it("counts consecutive UTC days with at least 1 hour", () => {
    const days = [
      { day: "2026-12-20", seconds: 3600 },
      { day: "2026-12-19", seconds: 4000 },
      { day: "2026-12-18", seconds: 3599 },
      { day: "2026-12-17", seconds: 9000 },
    ];
    expect(tokenStreak(days, "2026-12-20")).toBe(2);
  });

  it("keeps yesterday's streak while today is under 1 hour", () => {
    const days = [
      { day: "2026-12-20", seconds: 600 },
      { day: "2026-12-19", seconds: 3600 },
      { day: "2026-12-18", seconds: 3600 },
    ];
    expect(tokenStreak(days, "2026-12-20")).toBe(2);
  });

  it("is 0 after a missed day and never more than 7", () => {
    expect(tokenStreak([{ day: "2026-12-18", seconds: 7200 }], "2026-12-20")).toBe(0);
    const ten = Array.from({ length: 10 }, (_, i) => ({ day: `2026-12-${String(20 - i).padStart(2, "0")}`, seconds: 3600 }));
    expect(tokenStreak(ten, "2026-12-20")).toBe(7);
  });
});
