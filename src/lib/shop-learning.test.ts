import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { SHOP_LESSONS, PGN_PACKS, lessonPgn, packPgn } from "./shop-learning";

describe("Original free PGN library", () => {
  for (const lesson of SHOP_LESSONS) it(`${lesson.id} contains legal replayable moves`, () => {
    const game = new Chess(); game.loadPgn(lessonPgn(lesson));
    expect(game.history()).toEqual(lesson.moves);
    expect(game.getComments().length).toBe(lesson.notes.length);
  });
  it("complete library contains all four lessons", () => {
    expect(PGN_PACKS[0]!.lessonIds).toHaveLength(4);
    expect(packPgn(PGN_PACKS[0]!.lessonIds).split('[Event ').length - 1).toBe(4);
  });
});