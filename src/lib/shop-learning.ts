import { Chess } from "chess.js";

export interface ShopLesson {
  id: string;
  title: string;
  theme: string;
  fen: string;
  moves: string[];
  notes: string[];
}

// Original instructional positions and annotations, not copied course material.
export const SHOP_LESSONS: ShopLesson[] = [
  { id: "opening-foundations", title: "Opening Foundations", theme: "Development · King safety", fen: "start", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O", "Nf6", "d3", "d6"], notes: ["Take central space with your pawn.", "Black answers in the center.", "Develop a knight while attacking e5.", "Black defends and develops.", "Aim your bishop at the king's side.", "Black develops the bishop too.", "Castle before starting an attack.", "Black develops the remaining knight.", "Support your center and free your bishop.", "Both sides are ready for the middlegame."] },
  { id: "rook-mate", title: "The Back-Rank Finish", theme: "Checkmate · Pattern recognition", fen: "6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1", moves: ["Re8#"], notes: ["The black pawns block the king's escape. Put your rook on the eighth rank."] },
  { id: "knight-fork", title: "Knight Forks", theme: "Tactics · Double attacks", fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", moves: ["Nc7+", "Kd7", "Nxa8"], notes: ["Move your knight to c7: check the king and attack the rook.", "The king must escape the check.", "Capture the rook and turn the fork into material."] },
  { id: "promotion-race", title: "Turn a Pawn into a Queen", theme: "Endgames · Promotion", fen: "7k/4P3/6K1/8/8/8/8/8 w - - 0 1", moves: ["e8=Q#"], notes: ["Promote on e8. Your king controls the escape squares."] },
];

export function lessonPgn(lesson: ShopLesson): string {
  const game = lesson.fen === "start" ? new Chess() : new Chess(lesson.fen);
  game.header("Event", `MasterChess Original — ${lesson.title}`, "White", "Training", "Black", "Practice", "Result", "*");
  lesson.moves.forEach((move, index) => { game.move(move); game.setComment(lesson.notes[index] ?? ""); });
  if (game.isCheckmate()) game.header("Result", game.turn() === "b" ? "1-0" : "0-1");
  return game.pgn();
}

export const PGN_PACKS = [
  { id: "complete-training", title: "MasterChess Training Library", description: "Four original annotated examples: development, forks, back-rank mate and promotion.", lessonIds: SHOP_LESSONS.map(l => l.id) },
  { id: "tactical-patterns", title: "Tactical Patterns", description: "Replay a knight fork and a back-rank finish on your own board.", lessonIds: ["knight-fork", "rook-mate"] },
  { id: "opening-and-endgame", title: "First Moves & Final Moves", description: "A safe opening sequence and a promotion finish, with move-by-move notes.", lessonIds: ["opening-foundations", "promotion-race"] },
];

export function packPgn(ids: string[]): string {
  return SHOP_LESSONS.filter(l => ids.includes(l.id)).map(lessonPgn).join("\n\n");
}