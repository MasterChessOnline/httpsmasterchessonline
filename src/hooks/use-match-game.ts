// Online play as the page sees it: the real queue first, and when nobody is
// found within GUEST_WAIT_MS, a game against Guest that runs on this device.
// Returns the same shape as useOnlineGame so the page treats both alike.
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { TIME_CONTROLS } from "@/components/ChessClock";
import { useOnlineGame, type EndReason, type OnlineGame, type OnlineGameStatus } from "@/hooks/use-online-game";
import { bumpMissionProgress } from "@/hooks/use-daily-missions";
import { getBotMove, getBotThinkMs } from "@/lib/bots/bot-engine";
import { getBotById, type BotProfile } from "@/lib/bots/profiles";
import {
  GUEST_NAME, GUEST_RATING, GUEST_WAIT_MS, LOCAL_PLAYER_ID,
  buildGuestGame, clockAfterMove, outcomeFor, shouldSeatGuest,
} from "@/lib/guest-opponent";

function guestProfile(): BotProfile | null {
  const base = getBotById("patient-petar") ?? getBotById("tactic-tanvi");
  return base ? { ...base, id: "guest", name: GUEST_NAME, rating: GUEST_RATING } : null;
}

function replay(pgn: string): Chess {
  const chess = new Chess();
  for (const san of pgn.split(" ").filter(Boolean)) {
    try { chess.move(san); } catch { break; }
  }
  return chess;
}

function finishOf(chess: Chess): { result: string; endReason: EndReason } | null {
  if (chess.isCheckmate()) return { result: chess.turn() === "w" ? "0-1" : "1-0", endReason: "checkmate" };
  if (chess.isStalemate()) return { result: "1/2-1/2", endReason: "stalemate" };
  if (chess.isThreefoldRepetition()) return { result: "1/2-1/2", endReason: "threefold" };
  if (chess.isInsufficientMaterial()) return { result: "1/2-1/2", endReason: "insufficient_material" };
  if (chess.isDraw()) return { result: "1/2-1/2", endReason: "fifty_move" };
  return null;
}

export function useMatchGame() {
  const online = useOnlineGame();
  const { user } = useAuth();
  const myId = user?.id ?? LOCAL_PLAYER_ID;

  const [guestGame, setGuestGame] = useState<OnlineGame | null>(null);
  const [guestStatus, setGuestStatus] = useState<OnlineGameStatus>("idle");
  // True while the real queue is being left so the screen never flashes back to the lobby.
  const [bridging, setBridging] = useState(false);

  const guestGameRef = useRef<OnlineGame | null>(null);
  const guestStatusRef = useRef<OnlineGameStatus>("idle");
  const onlineStatusRef = useRef(online.status);
  const [pendingSearch, setPendingSearch] = useState<{ tcIdx: number; startedAt: number } | null>(null);
  const replyTimer = useRef<number | null>(null);
  const turnStartedAt = useRef(0);
  const savedRef = useRef(false);
  const lastColorRef = useRef<"w" | "b">("w");
  const lastTcRef = useRef(4);

  useEffect(() => { onlineStatusRef.current = online.status; }, [online.status]);

  const putGame = useCallback((g: OnlineGame | null) => { guestGameRef.current = g; setGuestGame(g); }, []);
  const putStatus = useCallback((s: OnlineGameStatus) => { guestStatusRef.current = s; setGuestStatus(s); }, []);

  const stopReply = useCallback(() => {
    if (replyTimer.current) { window.clearTimeout(replyTimer.current); replyTimer.current = null; }
  }, []);
  const clearTimers = useCallback(() => {
    stopReply();
    setPendingSearch(null);
  }, [stopReply]);
  // Leaving the page stops the reply only; the pending search has its own cleanup.
  useEffect(() => stopReply, [stopReply]);

  const record = useCallback(async (g: OnlineGame, result: string) => {
    if (savedRef.current || !user) return;
    const moves = g.pgn.split(" ").filter(Boolean);
    if (moves.length < 2) return;
    savedRef.current = true;
    const myColor: "w" | "b" = g.white_player_id === user.id ? "w" : "b";
    try {
      await supabase.from("bot_games" as any).insert({
        user_id: user.id,
        bot_key: "guest",
        bot_name: GUEST_NAME,
        bot_rating: GUEST_RATING,
        player_color: myColor,
        result,
        outcome: outcomeFor(result, myColor),
        pgn: replay(g.pgn).pgn(),
        move_count: moves.length,
        time_control_label: g.time_control_label,
        rating_change: null,
      } as any);
      await bumpMissionProgress(user.id, "games_played", 1);
    } catch { /* the game itself is already over on screen */ }
  }, [user]);

  const finish = useCallback((result: string, endReason: EndReason) => {
    const g = guestGameRef.current;
    if (!g || g.status !== "active") return;
    if (replyTimer.current) { window.clearTimeout(replyTimer.current); replyTimer.current = null; }
    const done: OnlineGame = { ...g, status: "finished", result, end_reason: endReason };
    putGame(done);
    putStatus("finished");
    void record(done, result);
  }, [putGame, putStatus, record]);

  const scheduleReply = useCallback((g: OnlineGame) => {
    const bot = guestProfile();
    if (!bot) return;
    turnStartedAt.current = Date.now();
    const chess = replay(g.pgn);
    if (chess.isGameOver()) return;
    const guestIsWhite = g.white_player_id !== myId;
    const remaining = guestIsWhite ? g.white_time : g.black_time;
    const unlimited = TIME_CONTROLS.some((t) => t.label === g.time_control_label && t.seconds === 0);

    void getBotMove(chess, bot).then((decision) => {
      let think = getBotThinkMs(bot, { baseSeconds: 2, ply: chess.history().length, fromBook: decision.fromBook, critical: false });
      // Short on time: move fast, as a person would.
      if (!unlimited && remaining < 20) think = 300 + Math.random() * 500;
      else if (!unlimited && remaining > 120 && chess.history().length > 10) think += Math.random() * 2500;
      const wait = Math.max(250, think - (Date.now() - turnStartedAt.current));
      replyTimer.current = window.setTimeout(() => {
        const cur = guestGameRef.current;
        if (!cur || cur.id !== g.id || cur.status !== "active" || cur.move_number !== g.move_number) return;
        let mv;
        try { mv = chess.move(decision.move); } catch { return; }
        if (!mv) return;
        const used = Date.now() - turnStartedAt.current;
        const next: OnlineGame = {
          ...cur,
          fen: chess.fen(),
          pgn: cur.pgn ? `${cur.pgn} ${mv.san}` : mv.san,
          turn: chess.turn(),
          move_number: (cur.move_number ?? 0) + 1,
          last_move_from: mv.from,
          last_move_to: mv.to,
          last_move_at: new Date().toISOString(),
          white_time: guestIsWhite ? clockAfterMove(cur.white_time, used, cur.increment, unlimited) : cur.white_time,
          black_time: guestIsWhite ? cur.black_time : clockAfterMove(cur.black_time, used, cur.increment, unlimited),
        };
        putGame(next);
        const end = finishOf(chess);
        // Let the board show the last move before the game locks.
        if (end) window.setTimeout(() => finish(end.result, end.endReason), 60);
      }, wait);
    }).catch(() => { /* engine unavailable: the clock decides */ });
  }, [myId, putGame, finish]);

  const startGuestGame = useCallback((tcIdx: number, color?: "w" | "b") => {
    const tc = TIME_CONTROLS[tcIdx] ?? TIME_CONTROLS[4]!;
    const myColor = color ?? (Math.random() < 0.5 ? "w" : "b");
    lastColorRef.current = myColor;
    lastTcRef.current = tcIdx;
    savedRef.current = false;
    const g = buildGuestGame({ id: crypto.randomUUID(), myId, myColor, timeControl: tc });
    putGame(g);
    putStatus("playing");
    if (myColor === "b") scheduleReply(g);
  }, [myId, putGame, putStatus, scheduleReply]);

  // The wait runs from an effect keyed on the pending search, so a remount of
  // the page (or of this hook) restarts the timer instead of losing it.
  const seatAfterWait = useCallback(async (tcIdx: number, startedAt: number) => {
    const waited = Date.now() - startedAt + 50; // timers may fire a few ms early
    if (user) {
      if (!shouldSeatGuest(waited, onlineStatusRef.current === "searching")) return;
      setBridging(true);
      try { await online.cancelSearch(); } catch { /* queue row expires on its own */ }
      setBridging(false);
    } else if (!shouldSeatGuest(waited, guestStatusRef.current === "searching")) {
      return;
    }
    setPendingSearch(null);
    startGuestGame(tcIdx);
  }, [user, online, startGuestGame]);
  const seatAfterWaitRef = useRef(seatAfterWait);
  useEffect(() => { seatAfterWaitRef.current = seatAfterWait; }, [seatAfterWait]);

  useEffect(() => {
    if (!pendingSearch) return;
    const { tcIdx, startedAt } = pendingSearch;
    const left = Math.max(0, GUEST_WAIT_MS - (Date.now() - startedAt));
    const id = window.setTimeout(() => { void seatAfterWaitRef.current(tcIdx, startedAt); }, left);
    return () => window.clearTimeout(id);
  }, [pendingSearch]);

  const searchMatch = useCallback(async (tcIdx: number) => {
    clearTimers();
    lastTcRef.current = tcIdx;
    setPendingSearch({ tcIdx, startedAt: Date.now() });
    if (user) await online.searchMatch(tcIdx);
    else putStatus("searching");
  }, [user, online, clearTimers, putStatus]);

  const cancelSearch = useCallback(async () => {
    clearTimers();
    if (user) await online.cancelSearch();
    else putStatus("idle");
  }, [user, online, clearTimers, putStatus]);

  const makeMove: typeof online.makeMove = useCallback(async (fenBefore, fen, san, from, to, turn, whiteTime, blackTime, promotion, end) => {
    const g = guestGameRef.current;
    if (!g) return online.makeMove(fenBefore, fen, san, from, to, turn, whiteTime, blackTime, promotion, end);
    if (g.status !== "active") return;
    const next: OnlineGame = {
      ...g,
      fen,
      pgn: g.pgn ? `${g.pgn} ${san}` : san,
      turn,
      move_number: (g.move_number ?? 0) + 1,
      last_move_from: from,
      last_move_to: to,
      last_move_at: new Date().toISOString(),
      white_time: whiteTime,
      black_time: blackTime,
    };
    putGame(next);
    if (end) finish(end.result, end.endReason);
    else scheduleReply(next);
  }, [online, putGame, finish, scheduleReply]);

  const endGame: typeof online.endGame = useCallback(async (result, endReason = "checkmate") => {
    if (!guestGameRef.current) return online.endGame(result, endReason);
    finish(result, endReason);
    return { ok: true as const };
  }, [online, finish]);

  const resign: typeof online.resign = useCallback(async () => {
    const g = guestGameRef.current;
    if (!g) return online.resign();
    finish(g.white_player_id === myId ? "0-1" : "1-0", "resignation");
    return { ok: true as const };
  }, [online, finish, myId]);

  const abortGame: typeof online.abortGame = useCallback(async () => {
    const g = guestGameRef.current;
    if (!g) return online.abortGame();
    if ((g.move_number ?? 0) > 0) return { ok: false, error: "moves_played" as const };
    clearTimers();
    putGame({ ...g, status: "aborted", end_reason: "agreement" });
    putStatus("finished");
    return { ok: true as const };
  }, [online, clearTimers, putGame, putStatus]);

  const reset = useCallback(() => {
    clearTimers();
    putGame(null);
    putStatus("idle");
    online.reset();
  }, [online, clearTimers, putGame, putStatus]);

  /** Same opponent again, colours swapped. */
  const rematchGuest = useCallback(() => {
    clearTimers();
    startGuestGame(lastTcRef.current, lastColorRef.current === "w" ? "b" : "w");
  }, [clearTimers, startGuestGame]);

  const isGuestGame = guestGame !== null;
  const status: OnlineGameStatus = isGuestGame
    ? guestStatus
    : bridging || guestStatus === "searching" ? "searching" : online.status;

  return {
    status,
    game: guestGame ?? online.game,
    myColor: isGuestGame ? (guestGame.white_player_id === myId ? ("w" as const) : ("b" as const)) : online.myColor,
    error: online.error,
    ratingResult: isGuestGame ? null : online.ratingResult,
    connection: isGuestGame ? ("live" as const) : online.connection,
    searchMatch, cancelSearch, makeMove, endGame, resign, abortGame, reset,
    loadGameById: online.loadGameById,
    isGuestGame, rematchGuest,
  };
}
