import { describe, it, expect } from "vitest";
import { hideBlocked } from "@/lib/moderation";
import { isInPhoneApp } from "@/lib/in-app";

const msgs = [
  { id: 1, user_id: "me" },
  { id: 2, user_id: "troll" },
  { id: 3, user_id: "friend" },
];

describe("Blocked players' content is hidden", () => {
  it("removes everything a blocked player wrote", () =>
    expect(hideBlocked(msgs, (m) => m.user_id, new Set(["troll"]), "me").map((m) => m.id)).toEqual([1, 3]));
  it("shows everything when nobody is blocked", () =>
    expect(hideBlocked(msgs, (m) => m.user_id, new Set(), "me")).toHaveLength(3));
  it("never hides your own content", () =>
    expect(hideBlocked(msgs, (m) => m.user_id, new Set(["me"]), "me").map((m) => m.id)).toEqual([1, 2, 3]));
});

describe("Card payments are left out inside the phone app", () => {
  it("recognises the phone app", () =>
    expect(isInPhoneApp("Mozilla/5.0 (iPhone) AppleWebKit/605 MasterChessApp")).toBe(true));
  it("treats an ordinary browser as the website", () =>
    expect(isInPhoneApp("Mozilla/5.0 (iPhone) AppleWebKit/605 Safari/604")).toBe(false));
});
