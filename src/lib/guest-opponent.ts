// The opponent that takes the seat when the queue stays empty: shown as
// "Guest", rated 1200, and played on this device.
import type { OnlineGame } from "@/hooks/use-online-game";

/** How long a player waits in the queue before Guest takes the seat. */
export const GUEST_WAIT_MS = 8000;
export const GUEST_NAME = "Guest";
export const GUEST_RATING = 1200;
export const GUEST_OPPONENT_ID = "00000000-0000-4000-8000-00000000006e";
/** Stand-in id for a visitor who plays without an account. */
export const LOCAL_PLAYER_ID = "00000000-0000-4000-8000-000000000001";

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function isGuestOpponent(id: string | null | undefined): boolean {
  return id === GUEST_OPPONENT_ID;
}

/** Guest sits down only once the wait is over and nobody else was found. */
export function shouldSeatGuest(waitedMs: number, stillSearching: boolean): boolean {
  return stillSearching && waitedMs >= GUEST_WAIT_MS;
}

export function buildGuestGame(opts: {
  id: string;
  myId: string;
  myColor: "w" | "b";
  timeControl: { label: string; seconds: number; increment: number };
}): OnlineGame {
  const { id, myId, myColor, timeControl } = opts;
  return {
    id,
    white_player_id: myColor === "w" ? myId : GUEST_OPPONENT_ID,
    black_player_id: myColor === "b" ? myId : GUEST_OPPONENT_ID,
    fen: START_FEN,
    pgn: "",
    status: "active",
    result: null,
    white_time: timeControl.seconds,
    black_time: timeControl.seconds,
    time_control_label: timeControl.label,
    increment: timeControl.increment,
    last_move_at: null,
    last_move_from: null,
    last_move_to: null,
    turn: "w",
    move_number: 0,
    is_rated: false,
    end_reason: null,
  };
}

/** Clock of the side that just moved: time used comes off, the increment goes on. */
export function clockAfterMove(remaining: number, usedMs: number, increment: number, unlimited: boolean): number {
  if (unlimited) return remaining;
  return Math.max(0, Math.round(remaining - usedMs / 1000)) + increment;
}

/** Result from the player's side. */
export function outcomeFor(result: string, myColor: "w" | "b"): "win" | "loss" | "draw" {
  if (result === "1/2-1/2") return "draw";
  return (result === "1-0") === (myColor === "w") ? "win" : "loss";
}
