import { Chess, type Move, type PieceSymbol } from "chess.js";

// Centipawn values; the king is never traded, so it carries none.
const VALUE: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const MATE = 100000;

export type BotLevel = {
  /** Plies searched. */
  depth: number;
  /** 0..1 chance of playing a random legal move instead of the best one. */
  slip: number;
};

/** Small bonus for standing near the centre: knights, bishops and pawns play better there. */
function centre(file: number, rank: number): number {
  const d = Math.abs(3.5 - file) + Math.abs(3.5 - rank);
  return Math.round((7 - d) * 4);
}

/** Material and placement, from the side to move's point of view. */
function evaluate(chess: Chess): number {
  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    const row = board[r];
    if (!row) continue;
    for (let f = 0; f < 8; f++) {
      const piece = row[f];
      if (!piece) continue;
      let v = VALUE[piece.type];
      if (piece.type === "n" || piece.type === "b") v += centre(f, r);
      if (piece.type === "p") v += centre(f, r) / 2 + (piece.color === "w" ? 6 - r : r - 1) * 5;
      score += piece.color === "w" ? v : -v;
    }
  }
  return chess.turn() === "w" ? score : -score;
}

function ordered(chess: Chess): Move[] {
  const moves = chess.moves({ verbose: true });
  const weight = (m: Move) => (m.captured ? VALUE[m.captured] * 10 - VALUE[m.piece] : 0) + (m.promotion ? 800 : 0);
  return moves.sort((a, b) => weight(b) - weight(a));
}

function search(chess: Chess, depth: number, alpha: number, beta: number, ply: number): number {
  if (chess.isCheckmate()) return -MATE + ply;
  if (chess.isDraw() || chess.isStalemate()) return 0;
  if (depth === 0) return evaluate(chess);
  let best = -Infinity;
  for (const move of ordered(chess)) {
    chess.move(move.san);
    const score = -search(chess, depth - 1, -beta, -alpha, ply + 1);
    chess.undo();
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/** The move the bot plays from this position, in SAN, or null when the game is over. */
export function pickMove(fen: string, level: BotLevel, random: () => number = Math.random): string | null {
  const chess = new Chess(fen);
  const moves = ordered(chess);
  if (moves.length === 0) return null;
  if (random() < level.slip) {
    const slip = moves[Math.floor(random() * moves.length)];
    if (slip) return slip.san;
  }
  let bestScore = -Infinity;
  let best: string[] = [];
  for (const move of moves) {
    chess.move(move.san);
    const score = -search(chess, level.depth - 1, -Infinity, Infinity, 1);
    chess.undo();
    if (score > bestScore) {
      bestScore = score;
      best = [move.san];
    } else if (score === bestScore) {
      best.push(move.san);
    }
  }
  return best[Math.floor(random() * best.length)] ?? best[0] ?? null;
}

export type Outcome = { result: "win" | "loss" | "draw"; reason: string; score: string };

/** How the game ended for the player with the white pieces, or null while it is still going. */
export function outcomeFor(chess: Chess): Outcome | null {
  if (chess.isCheckmate()) {
    const playerWon = chess.turn() === "b";
    return playerWon
      ? { result: "win", reason: "Checkmate", score: "1–0" }
      : { result: "loss", reason: "Checkmate", score: "0–1" };
  }
  if (chess.isStalemate()) return { result: "draw", reason: "Stalemate", score: "½–½" };
  if (chess.isThreefoldRepetition()) return { result: "draw", reason: "Repetition", score: "½–½" };
  if (chess.isInsufficientMaterial()) return { result: "draw", reason: "Not enough pieces to mate", score: "½–½" };
  if (chess.isDraw()) return { result: "draw", reason: "Fifty-move rule", score: "½–½" };
  return null;
}
