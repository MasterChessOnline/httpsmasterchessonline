import { describe, expect, it } from "vitest";
import {
  GUEST_NAME, GUEST_RATING, GUEST_WAIT_MS, GUEST_OPPONENT_ID,
  buildGuestGame, clockAfterMove, outcomeFor, shouldSeatGuest,
} from "@/lib/guest-opponent";

describe("Guest opponent", () => {
  it("takes the seat after 8 seconds without an opponent, not before", () => {
    expect(GUEST_WAIT_MS).toBe(8000);
    expect(shouldSeatGuest(7999, true)).toBe(false);
    expect(shouldSeatGuest(8000, true)).toBe(true);
    expect(shouldSeatGuest(20000, false)).toBe(false);
  });

  it("is shown as Guest with a 1200 rating", () => {
    expect(GUEST_NAME).toBe("Guest");
    expect(GUEST_RATING).toBe(1200);
  });

  it("sits on the other colour with the chosen time control", () => {
    const g = buildGuestGame({ id: "x", myId: "me", myColor: "b", timeControl: { label: "3+2", seconds: 180, increment: 2 } });
    expect(g.white_player_id).toBe(GUEST_OPPONENT_ID);
    expect(g.black_player_id).toBe("me");
    expect([g.white_time, g.black_time, g.increment, g.time_control_label]).toEqual([180, 180, 2, "3+2"]);
  });

  it("takes used time off the clock and adds the increment", () => {
    expect(clockAfterMove(180, 4000, 2, false)).toBe(178);
    expect(clockAfterMove(1, 5000, 0, false)).toBe(0);
    expect(clockAfterMove(0, 5000, 0, true)).toBe(0);
  });

  it("reads the result from the player's side", () => {
    expect(outcomeFor("1-0", "w")).toBe("win");
    expect(outcomeFor("1-0", "b")).toBe("loss");
    expect(outcomeFor("1/2-1/2", "b")).toBe("draw");
  });
});

import { playButtonHref } from "@/lib/landingVariants";

describe("Play button target", () => {
  it("sends a visitor without an account to the bots and an account to the online lobby, where tempo and rated or casual are chosen first", () => {
    expect(playButtonHref(false)).toBe("/play-guest");
    expect(playButtonHref(true)).toBe("/play/online");
  });
});
