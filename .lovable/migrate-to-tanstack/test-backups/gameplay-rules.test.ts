import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";

describe("Gameplay rules retained through the board layout update", () => {
  it("rejects an illegal pawn jump", () => {
    const game = new Chess();
    expect(() => game.move({ from: "e2", to: "e5" })).toThrow();
    expect(game.history()).toHaveLength(0);
  });
  it("detects checkmate", () => {
    const game = new Chess();
    ["f3", "e5", "g4", "Qh4#"].forEach(move => game.move(move));
    expect(game.isCheckmate()).toBe(true);
    expect(game.turn()).toBe("w");
  });
  it("detects stalemate without calling it checkmate", () => {
    const game = new Chess("7k/5K2/6Q1/8/8/8/8/8 b - - 0 1");
    expect(game.isStalemate()).toBe(true);
    expect(game.isCheckmate()).toBe(false);
  });
  it("detects threefold repetition", () => {
    const game = new Chess();
    ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1", "Ng8"].forEach(move => game.move(move));
    expect(game.isThreefoldRepetition()).toBe(true);
    expect(game.isDraw()).toBe(true);
  });
});