import { expect, test } from "bun:test";
import { Chess } from "chess.js";

import { outcomeFor, pickMove } from "./engine";

test("the bot plays mate in one when it has it", () => {
  // Black to move: Qh4# after 1.f3 e5 2.g4
  const fen = "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2";
  expect(pickMove(fen, { depth: 2, slip: 0 })).toBe("Qh4#");
});

test("the bot takes a free queen", () => {
  const fen = "4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1";
  expect(pickMove(fen, { depth: 2, slip: 0 })).toBe("exd5");
});

test("every move the bot picks is legal, slips included", () => {
  const chess = new Chess();
  for (let i = 0; i < 12; i++) {
    const san = pickMove(chess.fen(), { depth: 1, slip: 0.5 });
    expect(san).not.toBeNull();
    chess.move(san as string);
  }
});

test("no move and a loss for White once White is mated", () => {
  const chess = new Chess("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
  expect(pickMove(chess.fen(), { depth: 2, slip: 0 })).toBeNull();
  expect(outcomeFor(chess)).toEqual({ result: "loss", reason: "Checkmate", score: "0–1" });
});
