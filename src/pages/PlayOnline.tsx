import UserContentMenu from "@/components/moderation/UserContentMenu";
import { useBlocks } from "@/hooks/use-blocks";
import { hideBlocked } from "@/lib/moderation";
import Seo from "@/components/Seo";
import { useGameMode } from "@/hooks/use-game-mode";
import { useState, useEffect, useRef, useCallback } from "react";
import { Chess, Square } from "chess.js";
import Navbar from "@/components/Navbar";
import CreateAccountBanner from "@/components/CreateAccountBanner";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Wifi, Flag, Timer, Loader2, Send, Users, Swords, RotateCcw, Handshake, Zap, Eye, MonitorOff } from "lucide-react";
import ChessClock, { TIME_CONTROLS } from "@/components/ChessClock";
import { useOnlineGame } from "@/hooks/use-online-game";
import ChessBoard from "@/components/chess/ChessBoard";
import { BOARD_CONTAINER_CLASS, BOARD_CONTAINER_FOCUS_CLASS } from "@/lib/board-sizing";
import "@/components/chess/game-layout.css";
import PromotionDialog, { type PromotionPiece } from "@/components/chess/PromotionDialog";
import { useToast } from "@/hooks/use-toast";
import RatingChange from "@/components/RatingChange";
import { playChessSound } from "@/lib/chess-sounds";
import { triggerHaptic } from "@/lib/haptics";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/lib/router-compat";
import DynamicBackground from "@/components/DynamicBackground";
import GameStatusOverlay from "@/components/chess/GameStatusOverlay";
import GameEndOverlay, { type GameEndVariant } from "@/components/effects/GameEndOverlay";
import GameOverOverlay from "@/components/chess/GameOverOverlay";
import QuickChat from "@/components/chess/QuickChat";
import VoiceChatPanel from "@/components/VoiceChatPanel";
import { detectOpening } from "@/lib/openings-detector";
import { BookOpen, Sparkles } from "lucide-react";
import CountryFlag from "@/components/CountryFlag";
import EmptyLobbyActions from "@/components/EmptyLobbyActions";
import PrimeTimeBanner from "@/components/PrimeTimeBanner";
import QueueBeacon from "@/components/QueueBeacon";
import QueueBotFallback from "@/components/QueueBotFallback";
import ComeBackTomorrowCard from "@/components/ComeBackTomorrowCard";
import { trackRetention } from "@/lib/funnel";




const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

const PIECE_DISPLAY: Record<string, { symbol: string; className: string }> = {
  wk: { symbol: "♔", className: "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" },
  wq: { symbol: "♕", className: "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" },
  wr: { symbol: "♖", className: "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" },
  wb: { symbol: "♗", className: "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" },
  wn: { symbol: "♘", className: "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" },
  wp: { symbol: "♙", className: "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" },
  bk: { symbol: "♚", className: "text-[hsl(220,15%,8%)] drop-shadow-[0_0_4px_rgba(255,255,255,0.3)]" },
  bq: { symbol: "♛", className: "text-[hsl(220,15%,8%)] drop-shadow-[0_0_4px_rgba(255,255,255,0.3)]" },
  br: { symbol: "♜", className: "text-[hsl(220,15%,8%)] drop-shadow-[0_0_4px_rgba(255,255,255,0.3)]" },
  bb: { symbol: "♝", className: "text-[hsl(220,15%,8%)] drop-shadow-[0_0_4px_rgba(255,255,255,0.3)]" },
  bn: { symbol: "♞", className: "text-[hsl(220,15%,8%)] drop-shadow-[0_0_4px_rgba(255,255,255,0.3)]" },
  bp: { symbol: "♟", className: "text-[hsl(220,15%,8%)] drop-shadow-[0_0_4px_rgba(255,255,255,0.3)]" },
};

interface ChatMessage {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
}

const TC_PRESET_BY_PARAM: Record<string, number> = {
  bullet: 1, // 1+0
  blitz: 4, // 3+0
  rapid: 8, // 10+0
  classical: 11,
};

function resolveTcParam(raw: string): number {
  if (!raw) return 4;
  const key = raw.toLowerCase().trim();
  if (key in TC_PRESET_BY_PARAM) return TC_PRESET_BY_PARAM[key]!;
  // Try matching by label (e.g. "1+0", "3+0", "15+10")
  const idx = TIME_CONTROLS.findIndex((t) => t.label.toLowerCase() === key);
  return idx >= 0 ? idx : 4;
}

const PlayOnline = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const { blocked } = useBlocks();
  useGameMode(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tcParam = searchParams.get("tc") || "";
  const initialTcIdx = resolveTcParam(tcParam);
  const {
    status: onlineStatus, game: onlineGame, myColor, error: onlineError, ratingResult, connection,
    searchMatch, cancelSearch, makeMove, endGame, resign, abortGame, reset: resetOnline, loadGameById,
  } = useOnlineGame();

  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  // True once the queue has been empty for a while — we then show real
  // alternatives (invite link, bots, puzzles) instead of an endless spinner.
  const [queueStalled, setQueueStalled] = useState(false);
  // Seconds spent in the current queue — drives the honest bot warm-up offer.
  const [queueWaited, setQueueWaited] = useState(0);

  useEffect(() => {
    if (onlineStatus !== "searching") {
      setQueueStalled(false);
      setQueueWaited(0);
      return;
    }
    const t = window.setTimeout(() => setQueueStalled(true), 25000);
    const started = Date.now();
    const tick = window.setInterval(() => setQueueWaited(Math.round((Date.now() - started) / 1000)), 1000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(tick);
    };
  }, [onlineStatus]);

  // ?auto=1 → the visitor already pressed PLAY NOW (or just registered), so we
  // start the search for them instead of asking for one more click.
  const autoSearch = searchParams.get("auto") === "1";
  const autoFiredRef = useRef(false);

  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [timeoutWinner, setTimeoutWinner] = useState<string | null>(null);
  const [timeControlIdx, setTimeControlIdx] = useState(initialTcIdx);
  const gameRef = useRef(new Chess());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [opponentProfile, setOpponentProfile] = useState<{ display_name: string | null; rating: number; country: string | null; country_flag: string | null } | null>(null);
  const [gameMode, setGameMode] = useState<"rated" | "casual">("rated");
  const [focusMode, setFocusMode] = useState(false);
  const [drawOfferedByMe, setDrawOfferedByMe] = useState(false);
  const [drawOfferedByOpponent, setDrawOfferedByOpponent] = useState(false);
  const [drawOffersUsed, setDrawOffersUsed] = useState(0);
  const DRAW_OFFER_LIMIT = 4;
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [premove, setPremove] = useState<{ from: Square; to: Square; promotion?: PromotionPiece } | null>(null);
  // Mirror premove in a ref so the FEN-sync effect can read the freshest value
  // without waiting for a re-render. This makes premove execution instant.
  const premoveRef = useRef<{ from: Square; to: Square; promotion?: PromotionPiece } | null>(null);
  useEffect(() => { premoveRef.current = premove; }, [premove]);
  const [rematchOfferedByMe, setRematchOfferedByMe] = useState(false);
  const [rematchOfferedByOpponent, setRematchOfferedByOpponent] = useState(false);
  const [rematchInProgress, setRematchInProgress] = useState(false);
  const [isResigning, setIsResigning] = useState(false);
  const { toast, dismiss } = useToast();
  const boardFocusRef = useRef<HTMLDivElement>(null);

  const tc = TIME_CONTROLS[timeControlIdx]!;
  const unlimited = tc.seconds === 0;
  const [whiteTime, setWhiteTime] = useState(tc.seconds);
  const [blackTime, setBlackTime] = useState(tc.seconds);
  const [gameStarted, setGameStarted] = useState(false);

  const game = gameRef.current;
  const isGameOver = game.isGameOver() || !!timeoutWinner || onlineStatus === "finished";
  const boardFlipped = myColor === "b";

  // End-of-game audio + haptics + cinematic overlay. Fires once, with a 1s delay
  // so the final move animates in fully before the winner/draw sound plays.
  const endSoundFiredRef = useRef(false);
  const [endOverlay, setEndOverlay] = useState<{ variant: GameEndVariant; winnerLabel: string; detail: string } | null>(null);
  const playEndSound = useCallback((result: string, endReasonHint?: string) => {
    if (endSoundFiredRef.current) return;
    endSoundFiredRef.current = true;
    const isDraw = result === "1/2-1/2";
    const winnerColor = result === "1-0" ? "w" : result === "0-1" ? "b" : null;
    const iWon = !!winnerColor && winnerColor === myColor;
    const iLost = !!winnerColor && winnerColor !== myColor;

    // Haptics fire immediately (no sound delay) — feels punchy on mobile.
    if (isDraw) triggerHaptic("draw");
    else if (iWon) triggerHaptic("win");
    else if (iLost) triggerHaptic("loss");

    // Cinematic overlay variant: prefer the server's end_reason hint.
    const variant: GameEndVariant =
      endReasonHint === "resignation" ? "resign" :
      endReasonHint === "timeout"     ? "timeout" :
      isDraw                          ? "draw" :
                                        "checkmate";
    setEndOverlay({
      variant,
      winnerLabel: isDraw ? "Draw" : iWon ? "You Won" : "You Lost",
      detail:
        endReasonHint === "resignation" ? "by resignation" :
        endReasonHint === "timeout"     ? "on time" :
        endReasonHint === "agreement"   ? "by agreement" :
        isDraw                          ? "by draw" :
                                          "by checkmate",
    });

    setTimeout(() => {
      if (isDraw) playChessSound("drawMelody");
      else if (iWon) playChessSound("victory");
      else playChessSound("gameOver");
    }, 800);
  }, [myColor]);
  // Reset the latch when a fresh game starts.
  useEffect(() => {
    if (onlineStatus === "playing") { endSoundFiredRef.current = false; setEndOverlay(null); }
  }, [onlineStatus]);

  // Live opening detection — recomputed on every move from the SAN history.
  // Cheap, runs against an in-memory table; updates the banner instantly.
  const detectedOpening = (() => {
    const sans = moveHistory.length > 0
      ? moveHistory
      : (onlineGame?.pgn?.split(/\s+/).filter(t => t && !/^\d+\./.test(t)) ?? []);
    return detectOpening(sans);
  })();

  const displayFiles = boardFlipped ? [...FILES].reverse() : FILES;
  const displayRanks = boardFlipped ? [...RANKS].reverse() : RANKS;

  const opponentId = onlineGame
    ? myColor === "w" ? onlineGame.black_player_id : onlineGame.white_player_id
    : null;

  // Fetch opponent profile
  useEffect(() => {
    if (!opponentId) return;
    supabase.from("profiles").select("display_name, rating, country, country_flag").eq("user_id", opponentId).single().then(({ data }) => {
      if (data) setOpponentProfile(data as any);
    });
  }, [opponentId]);

  // Sync board from server state.
  // Two key invariants:
  //   1. Only rebuild the chess.js instance when the FEN actually changed.
  //   2. Only adopt the server clock when the server's last_move_at is newer
  //      than what we last adopted — otherwise the locally ticking clock
  //      gets jerked back every time we receive a no-op snapshot or our own
  //      optimistic echo, causing the "trzanje" the user reported.
  const lastAdoptedMoveAtRef = useRef<string | null>(null);
  useEffect(() => {
    if (!onlineGame || onlineStatus !== "playing") return;
    if (onlineGame.fen !== game.fen()) {
      const prevFen = game.fen();
      gameRef.current = new Chess(onlineGame.fen);
      setSelectedSquare(null);
      setLegalMoves([]);
      setGameStarted(true);
      if (onlineGame.pgn) setMoveHistory(onlineGame.pgn.split(" ").filter(Boolean));
      // Play sound for opponent's move (regular move sounds only — the
      // end-of-game melody is fired centrally with a 1s delay so the move is
      // visible to both players first).
      if (prevFen !== "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1" && gameRef.current.turn() === myColor) {
        const g = gameRef.current;
        if (g.isCheckmate() || g.isDraw() || g.isStalemate()) {
          // Soft "move" tick so the last move still has audible feedback;
          // the victory/draw melody is queued separately by the end-game effect.
          playChessSound("move");
        } else if (g.isCheck()) playChessSound("check");
        else {
          const moves = onlineGame.pgn?.split(" ").filter(Boolean) || [];
          const lastSan = moves[moves.length - 1] || "";
          playChessSound(lastSan.includes("x") ? "capture" : "move");
        }
      }

      // ⚡ PREMOVE EXECUTION — fire IMMEDIATELY after adopting opponent's move.
      // We use a ref (premoveRef) so we always read the freshest queued move,
      // and we run inside this same effect to avoid any extra render delay.
      const queued = premoveRef.current;
      if (queued && myColor && gameRef.current.turn() === myColor && !gameRef.current.isGameOver()) {
        try {
          const legal = gameRef.current.moves({ square: queued.from, verbose: true }) as Array<{ to: Square; flags: string }>;
          const match = legal.find((m) => m.to === queued.to);
          if (match) {
            const needsPromotion = match.flags.includes("p");
            premoveRef.current = null;
            setPremove(null);
            if (needsPromotion && !queued.promotion) {
              setPendingPromotion({ from: queued.from, to: queued.to });
            } else {
              // Defer one tick so React commits the new game state first.
              setTimeout(() => executeMove(queued.from, queued.to, queued.promotion ?? "q"), 0);
            }
          } else {
            // Illegal in the new position — silently discard.
            premoveRef.current = null;
            setPremove(null);
          }
        } catch {
          premoveRef.current = null;
          setPremove(null);
        }
      }
    }
    // Only adopt server clock when a NEW move was actually played.
    if (onlineGame.last_move_at && onlineGame.last_move_at !== lastAdoptedMoveAtRef.current) {
      lastAdoptedMoveAtRef.current = onlineGame.last_move_at;
      setWhiteTime(onlineGame.white_time);
      setBlackTime(onlineGame.black_time);
    }
  }, [onlineGame]);

  // Initial game setup
  useEffect(() => {
    if (onlineGame && onlineStatus === "playing") {
      setWhiteTime(onlineGame.white_time);
      setBlackTime(onlineGame.black_time);
      gameRef.current = new Chess(onlineGame.fen);
      if (onlineGame.pgn) setMoveHistory(onlineGame.pgn.split(" ").filter(Boolean));
      setGameStarted(true);
      playChessSound("start");
      // Gently bring the board into view WITHOUT yanking the whole page.
      // We only scroll if the board is actually off-screen; otherwise we leave
      // the viewport alone so the page doesn't visibly "jump" when a match starts.
      requestAnimationFrame(() => {
        const el = boardFocusRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const fullyVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
        if (!fullyVisible) {
          window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 80), behavior: "smooth" });
        }
      });
    }
  }, [onlineStatus]);

  useEffect(() => {
    if (isGameOver) {
      setDrawOfferedByMe(false);
      setDrawOfferedByOpponent(false);
      setPremove(null);
      dismiss();
    }
  }, [isGameOver, onlineStatus, dismiss]);

  // Centralized end-of-game melody — fires once with a delay so the final
  // move animates in fully before any winner/draw sound plays.
  useEffect(() => {
    if (!isGameOver) return;
    let result: string | null = null;
    if (onlineGame?.result) result = onlineGame.result;
    else if (timeoutWinner) result = timeoutWinner === "White" ? "1-0" : "0-1";
    else if (game.isCheckmate()) result = game.turn() === "w" ? "0-1" : "1-0";
    else if (game.isDraw() || game.isStalemate()) result = "1/2-1/2";
    const reasonHint = (onlineGame as any)?.end_reason as string | undefined
      ?? (timeoutWinner ? "timeout" : undefined);
    if (result) playEndSound(result, reasonHint);
  }, [isGameOver, onlineGame?.result, (onlineGame as any)?.end_reason, timeoutWinner, playEndSound, game]);

  // Chat subscription — kept active during BOTH `playing` and `finished` states
  // so post-game rematch signaling works on the game-over screen too.
  useEffect(() => {
    if (!onlineGame || (onlineStatus !== "playing" && onlineStatus !== "finished")) return;
    supabase.from("game_messages").select("*").eq("game_id", onlineGame.id)
      .order("created_at", { ascending: true }).then(({ data }) => {
        if (data) setChatMessages(data as ChatMessage[]);
      });
    const channel = supabase.channel(`chat-${onlineGame.id}-${Date.now()}`)
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "game_messages",
        filter: `game_id=eq.${onlineGame.id}`,
      }, (payload) => {
        const msg = payload.new as ChatMessage;
        setChatMessages(prev => [...prev, msg]);
        // Handle draw + rematch signaling
        if (msg.user_id !== user?.id) {
          if (msg.message === "__draw_offer__") {
            if (isGameOver) return;
            setDrawOfferedByOpponent(true);
            playChessSound("check");
            triggerHaptic("notify");
            toast({ title: "Draw offer", description: "Your opponent offers a draw." });
          } else if (msg.message === "__draw_accept__") {
            if (drawOfferedByMe) {
              endGame("1/2-1/2", "agreement");
            }
          } else if (msg.message === "__draw_decline__") {
            if (drawOfferedByMe) {
              setDrawOfferedByMe(false);
              toast({ title: "Draw declined", description: "Your opponent declined the draw." });
            }
          } else if (msg.message === "__rematch_offer__") {
            setRematchOfferedByOpponent(true);
            toast({ title: "Rematch offer", description: "Your opponent wants a rematch." });
          } else if (msg.message === "__rematch_decline__") {
            if (rematchOfferedByMe) {
              setRematchOfferedByMe(false);
              toast({ title: "Rematch declined", description: "Your opponent declined the rematch." });
            }
          } else if (msg.message.startsWith("__rematch_start__:")) {
            // The accepter created the new game and broadcast its id.
            const newId = msg.message.split(":")[1];
            if (newId) {
              setRematchOfferedByMe(false);
              setRematchOfferedByOpponent(false);
              navigate(`/play/online?game=${newId}`, { replace: true });
              // Smooth in-place reload — no full page restart.
              window.dispatchEvent(new CustomEvent("online-game-load", { detail: newId }));
            }
          }
        }
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [onlineGame?.id, onlineStatus, user?.id, drawOfferedByMe, rematchOfferedByMe, isGameOver, navigate]);

  // Rematch recovery: chat signalling is instant but dies on refresh, so the
  // durable `rematch_offers` row is re-read on mount and watched for the moment
  // the opponent accepts (they create the new game and write its id here).
  useEffect(() => {
    if (!onlineGame || !user?.id || (onlineStatus !== "playing" && onlineStatus !== "finished")) return;
    let cancelled = false;

    const sync = async () => {
      const { data } = await (supabase as any)
        .from("rematch_offers")
        .select("from_user_id, to_user_id, status, new_game_id")
        .eq("source_game_id", onlineGame.id);
      if (cancelled) return;
      for (const row of (data as any[]) || []) {
        if (row.status === "accepted" && row.new_game_id && row.from_user_id === user.id) {
          setRematchOfferedByMe(false);
          navigate(`/play/online?game=${row.new_game_id}`, { replace: true });
          window.dispatchEvent(new CustomEvent("online-game-load", { detail: row.new_game_id }));
          return;
        }
        if (row.status === "pending" && row.to_user_id === user.id) setRematchOfferedByOpponent(true);
        if (row.status === "pending" && row.from_user_id === user.id) setRematchOfferedByMe(true);
      }
    };
    sync();

    const ch = supabase
      .channel(`rematch-${onlineGame.id}-${user.id}`)
      .on("postgres_changes", {
        event: "*", schema: "public", table: "rematch_offers",
        filter: `source_game_id=eq.${onlineGame.id}`,
      }, () => sync())
      .subscribe();
    return () => { cancelled = true; supabase.removeChannel(ch); };
  }, [onlineGame?.id, onlineStatus, user?.id, navigate]);



  // Presence tracking — detect opponent disconnect.
  // The local clock keeps ticking the active player's time even if they're
  // offline, so when it hits 0 the existing timeout flow auto-forfeits them.
  // Here we just surface a UI banner with their remaining time.
  const [opponentOnline, setOpponentOnline] = useState(true);
  useEffect(() => {
    if (!onlineGame || !user?.id || onlineStatus !== "playing") return;
    const ch = supabase.channel(`presence-${onlineGame.id}`, {
      config: { presence: { key: user.id } },
    });
    const refresh = () => {
      const state = ch.presenceState() as Record<string, unknown[]>;
      setOpponentOnline(opponentId ? Boolean(state[opponentId]?.length) : true);
    };
    ch.on("presence", { event: "sync" }, refresh)
      .on("presence", { event: "join" }, refresh)
      .on("presence", { event: "leave" }, refresh)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") await ch.track({ online_at: new Date().toISOString() });
      });
    return () => { supabase.removeChannel(ch); };
  }, [onlineGame?.id, user?.id, opponentId, onlineStatus]);
  useEffect(() => {
    if (onlineStatus !== "playing") return;
    const last = chatMessages[chatMessages.length - 1];
    if (!last || last.message.startsWith("__")) return;
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chatMessages, onlineStatus]);

  const sendChat = async () => {
    if (!chatInput.trim() || !user || !onlineGame) return;
    await supabase.from("game_messages").insert({
      game_id: onlineGame.id, user_id: user.id, message: chatInput.trim(),
    });
    setChatInput("");
  };

  const handleTimeOut = useCallback((color: "w" | "b") => {
    const result = color === "w" ? "0-1" : "1-0";
    setTimeoutWinner(color === "w" ? "Black" : "White");
    // end melody fired centrally with 1s delay
    if (onlineGame) endGame(result, "timeout");
  }, [onlineGame, endGame]);

  const executeMove = (from: Square, to: Square, promotion: PromotionPiece = "q") => {
    // Always use the LIVE chess instance via ref — never the captured `game`
    // const, which may be stale when called from a setTimeout (e.g. premove
    // execution) after gameRef.current was just replaced by the FEN-sync effect.
    const live = gameRef.current;
    const fenBefore = live.fen();

    // Validate before calling .move() — chess.js v1 throws on invalid input.
    // Detect promotion from the legal-moves list so we don't pass a bogus
    // promotion piece for non-promotion moves (which can also throw).
    let move;
    try {
      const legal = live.moves({ square: from, verbose: true }) as Array<{ to: Square; flags: string; promotion?: string }>;
      const candidate = legal.find((m) => m.to === to);
      if (!candidate) return;
      const needsPromotion = candidate.flags.includes("p");
      move = live.move(needsPromotion ? { from, to, promotion } : { from, to });
    } catch {
      return;
    }
    if (!move) return;

    setMoveHistory(prev => [...prev, move.san]);
    setGameStarted(true);

    let wt = whiteTime, bt = blackTime;
    const inc = onlineGame?.increment || 0;
    if (!unlimited && inc > 0) {
      if (move.color === "w") { wt += inc; setWhiteTime(wt); }
      else { bt += inc; setBlackTime(bt); }
    }

    let finish: { result: string; endReason: NonNullable<Parameters<typeof endGame>[1]> } | undefined;
    if (live.isCheckmate()) {
      finish = { result: live.turn() === "w" ? "0-1" : "1-0", endReason: "checkmate" };
      playChessSound("move");
    } else if (live.isStalemate()) {
      finish = { result: "1/2-1/2", endReason: "stalemate" };
      playChessSound("move");
    } else if (live.isThreefoldRepetition()) {
      finish = { result: "1/2-1/2", endReason: "threefold" };
      playChessSound("move");
    } else if (live.isInsufficientMaterial()) {
      finish = { result: "1/2-1/2", endReason: "insufficient_material" };
      playChessSound("move");
    } else if (live.isDraw()) {
      finish = { result: "1/2-1/2", endReason: "fifty_move" };
      playChessSound("move");
    } else if (live.isCheck()) {
      playChessSound("check");
    } else if (move.captured) {
      playChessSound("capture");
    } else {
      playChessSound("move");
    }

    makeMove(fenBefore, live.fen(), move.san, move.from, move.to, live.turn(), wt, bt, promotion, finish);
  };

  const handleSquareClick = (square: Square) => {
    if (isGameOver || onlineStatus !== "playing" || pendingPromotion) return;

    // --- PREMOVE: opponent's turn → set/cancel a queued legal move ---
    if (myColor && game.turn() !== myColor) {
      if (premove && premove.from === square) {
        setPremove(null);
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }
      if (selectedSquare) {
        if (legalMoves.includes(square)) {
          setPremove({ from: selectedSquare, to: square });
        }
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }
      const piece = game.get(square);
      if (piece && piece.color === myColor) {
        setSelectedSquare(square);
        // Hypothetical position with our side to move so chess.js gives us
        // only the actually-legal piece moves (knight L-shapes only, etc.)
        try {
          const parts = game.fen().split(" ");
          parts[1] = myColor;
          parts[3] = "-";
          const hypo = new Chess();
          hypo.load(parts.join(" "));
          const moves = hypo.moves({ square, verbose: true }) as Array<{ to: Square }>;
          setLegalMoves(moves.map((m) => m.to));
        } catch {
          setLegalMoves([]);
        }
      }
      return;
    }

    if (selectedSquare && legalMoves.includes(square)) {
      // Detect promotion: pawn moving to last rank
      const piece = game.get(selectedSquare);
      const isPromotion = piece?.type === "p" && (square[1] === "8" || square[1] === "1");
      if (isPromotion) {
        setPendingPromotion({ from: selectedSquare, to: square });
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }
      executeMove(selectedSquare, square);
      setSelectedSquare(null);
      setLegalMoves([]);
      return;
    }

    const piece = game.get(square);
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(square);
      setLegalMoves(game.moves({ square, verbose: true }).map(m => m.to as Square));
    } else {
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  };

  // Execute a queued premove the moment it becomes our turn — but only if
  // it's still a legal move in the new position (otherwise silently discard).
  useEffect(() => {
    if (!premove || isGameOver || onlineStatus !== "playing") return;
    if (game.turn() !== myColor) return;
    const { from, to, promotion } = premove;
    const legal = game.moves({ square: from, verbose: true }) as Array<{ to: Square; flags: string }>;
    const match = legal.find((m) => m.to === to);
    setPremove(null);
    if (!match) return;
    const needsPromotion = match.flags.includes("p");
    if (needsPromotion && !promotion) {
      setPendingPromotion({ from, to });
      return;
    }
    executeMove(from, to, promotion ?? "q");
  }, [onlineGame?.fen, premove, myColor, isGameOver, onlineStatus]);

  const handlePromotionSelect = (piece: PromotionPiece) => {
    if (!pendingPromotion) return;
    executeMove(pendingPromotion.from, pendingPromotion.to, piece);
    setPendingPromotion(null);
  };

  const offerDraw = async () => {
    if (!user || !onlineGame || drawOfferedByMe) return;
    if (drawOffersUsed >= DRAW_OFFER_LIMIT) {
      toast({ title: "Draw offer limit reached", description: `You can only offer a draw ${DRAW_OFFER_LIMIT} times per game.`, variant: "destructive" });
      return;
    }
    setDrawOfferedByMe(true);
    setDrawOffersUsed((n) => n + 1);
    await supabase.from("game_messages").insert({
      game_id: onlineGame.id, user_id: user.id, message: "__draw_offer__",
    });
    toast({ title: "Draw offered", description: `${DRAW_OFFER_LIMIT - drawOffersUsed - 1} offers remaining this game.` });
  };

  const acceptDraw = async () => {
    if (!user || !onlineGame || !drawOfferedByOpponent) return;
    await supabase.from("game_messages").insert({
      game_id: onlineGame.id, user_id: user.id, message: "__draw_accept__",
    });
    setDrawOfferedByOpponent(false);
    endGame("1/2-1/2", "agreement");
    // end melody fired centrally with 1s delay
  };

  const declineDraw = async () => {
    if (!user || !onlineGame || !drawOfferedByOpponent) return;
    await supabase.from("game_messages").insert({
      game_id: onlineGame.id, user_id: user.id, message: "__draw_decline__",
    });
    setDrawOfferedByOpponent(false);
  };

  const handleResignNow = useCallback(() => {
    if (isResigning || isGameOver || onlineStatus !== "playing") return;
    setIsResigning(true);
    resign().then((r) => {
      if (r && r.ok === false) {
        toast({ title: "Resign failed", description: r.error || "Try again.", variant: "destructive" });
      } else {
        toast({ title: "You lost", description: "Game finished by resignation." });
      }
    }).finally(() => setIsResigning(false));
  }, [isResigning, isGameOver, onlineStatus, resign, toast]);

  useEffect(() => {
    if (!autoSearch || autoFiredRef.current) return;
    if (authLoading || !user || onlineStatus !== "idle") return;
    autoFiredRef.current = true;
    searchMatch(timeControlIdx);
  }, [autoSearch, authLoading, user, onlineStatus, timeControlIdx, searchMatch]);

  const resetAll = () => {
    resetOnline();
    gameRef.current = new Chess();
    setSelectedSquare(null);
    setLegalMoves([]);
    setMoveHistory([]);
    setChatMessages([]);
    setTimeoutWinner(null);
    setGameStarted(false);
    setWhiteTime(tc.seconds);
    setBlackTime(tc.seconds);
    setOpponentProfile(null);
    setDrawOfferedByMe(false);
    setDrawOfferedByOpponent(false);
    setDrawOffersUsed(0);
    setRematchOfferedByMe(false);
    setRematchOfferedByOpponent(false);
    setPremove(null);
    // Strip ?game=... from the URL so the recovery effect in use-online-game
    // doesn't immediately reload the just-finished game on the lobby screen
    // (which would re-display the old result and block "New Game").
    if (searchParams.get("game")) {
      navigate("/play/online", { replace: true });
    }
  };

  // PLAY AGAIN — never bounce a finished player back to the homepage: clear the
  // board and immediately queue for a fresh opponent in the same time control.
  const playAgain = () => {
    resetAll();
    setTimeout(() => searchMatch(timeControlIdx), 0);
  };

  // ── REMATCH ──
  // Either player can offer; when the opponent accepts, the accepter creates the
  // new online_games row (swapping colors so it's fair) and broadcasts its id.
  // Offers are ALSO persisted in `rematch_offers` so they survive a refresh —
  // chat-only signalling used to lose the offer whenever a player reloaded.
  const offerRematch = async () => {
    if (!user || !onlineGame || rematchOfferedByMe) return;
    setRematchOfferedByMe(true);
    const opponent = onlineGame.white_player_id === user.id
      ? onlineGame.black_player_id
      : onlineGame.white_player_id;
    await Promise.all([
      supabase.from("game_messages").insert({
        game_id: onlineGame.id, user_id: user.id, message: "__rematch_offer__",
      }),
      (supabase as any).from("rematch_offers").upsert({
        source_game_id: onlineGame.id,
        from_user_id: user.id,
        to_user_id: opponent,
        status: "pending",
      }, { onConflict: "source_game_id,from_user_id" }),
    ]);
    toast({ title: "Rematch offered", description: "Waiting for opponent…" });
  };

  const acceptRematch = async () => {
    if (!user || !onlineGame || !rematchOfferedByOpponent || rematchInProgress) return;
    setRematchInProgress(true);
    // Swap colors for fairness
    const newWhite = onlineGame.black_player_id;
    const newBlack = onlineGame.white_player_id;
    // Use the atomic start_online_game RPC so the 1-game-per-user rule is enforced.
    const { data: startRes, error: startErr } = await supabase.rpc("start_online_game" as any, {
      p_white_id: newWhite,
      p_black_id: newBlack,
      p_white_time: tc.seconds || 600,
      p_black_time: tc.seconds || 600,
      p_time_control_label: onlineGame.time_control_label,
      p_increment: onlineGame.increment,
    });
    const startOk = startRes && (startRes as any).ok === true;
    const created = startOk ? ((startRes as any).game as { id: string }) : null;
    if (startErr || !created) {
      setRematchInProgress(false);
      const reason = (startRes as any)?.error;
      toast({
        title: "Rematch failed",
        description: reason === "white_busy" || reason === "black_busy"
          ? "One of the players is already in another game."
          : "Could not create the new game.",
        variant: "destructive",
      });
      return;
    }
    // Tell the opponent which game id to join — via chat (instant) and via the
    // offer row (survives their refresh).
    await Promise.all([
      supabase.from("game_messages").insert({
        game_id: onlineGame.id, user_id: user.id, message: `__rematch_start__:${created.id}`,
      }),
      (supabase as any).from("rematch_offers")
        .update({ status: "accepted", new_game_id: created.id })
        .eq("source_game_id", onlineGame.id)
        .eq("to_user_id", user.id),
    ]);
    setRematchOfferedByOpponent(false);
    navigate(`/play/online?game=${created.id}`, { replace: true });
    window.dispatchEvent(new CustomEvent("online-game-load", { detail: created.id }));
  };

  const declineRematch = async () => {
    if (!user || !onlineGame || !rematchOfferedByOpponent) return;
    await Promise.all([
      supabase.from("game_messages").insert({
        game_id: onlineGame.id, user_id: user.id, message: "__rematch_decline__",
      }),
      (supabase as any).from("rematch_offers")
        .update({ status: "declined" })
        .eq("source_game_id", onlineGame.id)
        .eq("to_user_id", user.id),
    ]);
    setRematchOfferedByOpponent(false);
  };


  const activeClockColor = isGameOver || !gameStarted ? null : game.turn();
  const lastMove = onlineGame?.last_move_from && onlineGame?.last_move_to
    ? { from: onlineGame.last_move_from, to: onlineGame.last_move_to } : null;

  // Detailed end-of-game label.
  // Honors end_reason from the server (resignation/timeout/agreement/etc) so the
  // banner says exactly WHY the game ended, not just who won.
  const winnerWord = onlineGame?.result === "1-0" ? "White" : onlineGame?.result === "0-1" ? "Black" : null;
  const endReason = (onlineGame as any)?.end_reason as string | undefined;
  const endReasonLabel: Record<string, string> = {
    checkmate: "by checkmate",
    resignation: "by resignation",
    timeout: "on time",
    stalemate: "by stalemate",
    threefold: "by threefold repetition",
    fifty_move: "by fifty-move rule",
    insufficient_material: "by insufficient material",
    agreement: "by agreement",
  };
  const endReasonText = endReason ? endReasonLabel[endReason] ?? "" : "";

  const statusText = onlineGame?.status === "finished"
    ? onlineGame.result === "1/2-1/2"
      ? `Draw ${endReasonText}`.trim()
      : `${winnerWord} wins ${endReasonText}`.trim()
    : timeoutWinner ? `${timeoutWinner} wins on time!`
    : game.isCheckmate() ? `Checkmate! ${game.turn() === "w" ? "Black" : "White"} wins!`
    : game.isStalemate() ? "Stalemate"
    : game.isThreefoldRepetition() ? "Draw by threefold repetition"
    : game.isInsufficientMaterial() ? "Draw by insufficient material"
    : game.isDraw() ? "Draw by fifty-move rule"
    : game.isCheck() ? `${game.turn() === "w" ? "White" : "Black"} is in check!`
    : onlineStatus === "playing" && game.turn() === myColor ? "Your turn"
    : onlineStatus === "playing" ? "Opponent's turn" : "";

  if (authLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Seo title={"Play Chess Online Free vs Real Players — No Download | MasterChess"} description={"Play chess online free against real people in seconds — Bullet, Blitz, Rapid and Classical with ELO matchmaking. No download, no ads, no engine help in human games."} path="/play/online" type="website" />
        <Navbar />
        <main className="container mx-auto max-w-2xl px-4 pt-24 pb-16 text-center">
          <Wifi className="h-14 w-14 text-primary mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Play Online</h1>
          <p className="text-muted-foreground mb-6">
            Online games are rated, so they need an account — it takes a few seconds and
            you start with 500 coins.
          </p>
          {/* Signing up is the action here; logging in is the small link. */}
          <CreateAccountBanner
            surface="play_online_gate"
            headline="Create free account to play"
            className="text-left"
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <button onClick={() => navigate("/login")} className="font-semibold text-foreground hover:underline">
              Already have an account? Log in
            </button>
            <span className="opacity-30">·</span>
            <button onClick={() => navigate("/play")} className="font-semibold text-primary hover:underline">
              Play a bot right now
            </button>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ── LOBBY ──
  if (onlineStatus === "idle" || onlineStatus === "searching") {
    return (
      <div className="min-h-screen bg-background relative">
        <DynamicBackground />
        <Navbar />
        <main className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-16 relative z-10">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-1">
              Play <span className="text-gradient-gold">Online</span>
            </h1>
            <p className="text-sm text-muted-foreground">Find a real opponent and compete</p>
          </motion.div>

          <div className="max-w-lg mx-auto space-y-5">
            {/* Resume active game banner — 1 user = 1 active game rule */}
            {profile?.current_game_id && onlineStatus === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-primary/50 bg-primary/10 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-primary">You have an active game</p>
                  <p className="text-xs text-muted-foreground">Resume it before starting a new one.</p>
                </div>
                <Button size="sm" onClick={() => loadGameById(profile.current_game_id!)}>
                  Resume
                </Button>
              </motion.div>
            )}
            {/* Quick Start */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full">
              <button
                onClick={() => searchMatch(timeControlIdx)}
                disabled={onlineStatus === "searching"}
                className="w-full rounded-xl bg-primary text-primary-foreground py-4 text-lg font-bold shadow-glow hover:shadow-glow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Zap className="w-5 h-5" /> Play Now — Instant Match
              </button>
            </motion.div>

            {/* Time Control */}
            <div className="rounded-xl border border-border/50 bg-card/80 p-5 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Timer className="h-3.5 w-3.5" /> Time Control
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {TIME_CONTROLS.filter((_, i) => i < TIME_CONTROLS.length - 1).map((t, i) => (
                  <button key={t.label} onClick={() => { setTimeControlIdx(i); setWhiteTime(TIME_CONTROLS[i]!.seconds); setBlackTime(TIME_CONTROLS[i]!.seconds); }}
                    disabled={onlineStatus === "searching"}
                    className={`rounded-lg px-2 py-2.5 text-center transition-all border text-xs font-medium ${timeControlIdx === i ? "border-primary bg-primary/10 text-primary" : "border-border/50 bg-muted/20 text-muted-foreground hover:border-primary/30"} disabled:opacity-50`}>
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 text-[10px] text-muted-foreground justify-center">
                <span className="px-2 py-0.5 rounded bg-muted/30">Bullet</span>
                <span className="px-2 py-0.5 rounded bg-muted/30">Blitz</span>
                <span className="px-2 py-0.5 rounded bg-muted/30">Rapid</span>
                <span className="px-2 py-0.5 rounded bg-muted/30">Classical</span>
              </div>
            </div>

            {/* Game Mode */}
            <div className="rounded-xl border border-border/50 bg-card/80 p-5 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Game Mode</p>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setGameMode("rated")}
                  className={`rounded-lg p-3 border text-sm font-medium transition-all ${gameMode === "rated" ? "border-primary bg-primary/10 text-primary" : "border-border/50 text-muted-foreground hover:border-primary/30"}`}>
                  ⚔️ Rated
                </button>
                <button onClick={() => setGameMode("casual")}
                  className={`rounded-lg p-3 border text-sm font-medium transition-all ${gameMode === "casual" ? "border-primary bg-primary/10 text-primary" : "border-border/50 text-muted-foreground hover:border-primary/30"}`}>
                  🎮 Casual
                </button>
              </div>
            </div>

            {/* Player Card */}
            <div className="rounded-xl border border-border/50 bg-card/80 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{profile?.display_name || "Player"}</p>
                <p className="text-xs text-muted-foreground">Rating: {profile?.rating || 1200} ELO</p>
              </div>
            </div>

            <PrimeTimeBanner />

            <QueueBeacon waiting={onlineStatus === "searching"} />


            {onlineError && <p className="text-sm text-destructive text-center">{onlineError}</p>}

            {onlineStatus === "searching" ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-4 py-4">
                <div className="flex items-center justify-center gap-2 text-primary">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="font-medium">
                    {queueStalled ? "Still searching for your opponent…" : "Finding your opponent…"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Matching by your rating and time control</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" className="w-full" disabled>
                    Keep searching
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => navigate("/challenge")}>
                    Play with a friend
                  </Button>
                </div>
                <button onClick={cancelSearch} className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4">
                  Cancel search
                </button>
                {queueStalled && <QueueBotFallback waitedSeconds={queueWaited} />}
                {queueStalled && (
                  <EmptyLobbyActions
                    title="Your opponent is on the way"
                    subtitle="You stay in the queue — invite a friend or train meanwhile, and we'll pair you the moment someone joins."
                  />
                )}
              </motion.div>

            ) : (
              <div className="space-y-2">
                {(profile?.games_played ?? 0) === 0 && (
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
                    <p className="font-display text-base font-bold">Welcome to MasterChess ♟</p>
                    <p className="text-xs text-muted-foreground mt-1">Let's find your first opponent.</p>
                  </div>
                )}
                <Button className="w-full" size="lg" onClick={() => searchMatch(timeControlIdx)}>
                  <Wifi className="mr-2 h-5 w-5" /> Find Opponent
                </Button>
              </div>
            )}

            {/* Spectate link */}
            <Link to="/spectate" className="block">
              <button className="w-full rounded-xl border border-border/50 bg-card/80 p-3 text-sm text-muted-foreground hover:text-primary hover:border-primary/30 transition-all flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" /> Watch Live Games
              </button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── FOCUS MODE ──
  if (focusMode && (onlineStatus === "playing" || onlineStatus === "finished")) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center relative">
        <button onClick={() => setFocusMode(false)} className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-card/80 border border-border/50 text-xs text-muted-foreground hover:text-foreground transition-colors backdrop-blur-sm">
          <MonitorOff className="w-3.5 h-3.5 inline mr-1.5" /> Exit Focus
        </button>
        <div className={BOARD_CONTAINER_FOCUS_CLASS}>
          {/* Opponent clock */}
          {!unlimited && (
            <div className="flex justify-end mb-2">
              <span className={`font-mono text-lg font-bold ${(boardFlipped ? whiteTime : blackTime) <= 30 ? "text-destructive" : "text-foreground"}`}>
                {formatClock(boardFlipped ? whiteTime : blackTime)}
              </span>
            </div>
          )}
          <ChessBoard
            game={game}
            flipped={boardFlipped}
            selectedSquare={selectedSquare}
            legalMoves={legalMoves}
            lastMove={lastMove}
            isGameOver={isGameOver}
            isPlayerTurn={onlineStatus === "playing" && game.turn() === myColor}
            hintSquare={null}
            onSquareClick={handleSquareClick}
            premove={premove}
            className={BOARD_CONTAINER_FOCUS_CLASS}
          />
          {/* Player clock */}
          {!unlimited && (
            <div className="flex justify-end mt-2">
              <span className={`font-mono text-lg font-bold ${(boardFlipped ? blackTime : whiteTime) <= 30 ? "text-destructive" : "text-foreground"}`}>
                {formatClock(boardFlipped ? blackTime : whiteTime)}
              </span>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-muted-foreground font-mono">{statusText}</p>
        {!isGameOver && onlineGame && !opponentOnline && (
          <div className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            Opponent disconnected — they have until their clock runs out to return, or they forfeit on time.
          </div>
        )}
        {!isGameOver && onlineGame && connection === "reconnecting" && (
          <div className="mt-3 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs text-amber-400 flex items-center gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Reconnecting to server… your moves are still saved.
          </div>
        )}
        {!isGameOver && onlineGame && connection === "live" && (
          <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-emerald-400/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live sync
          </div>
        )}
        <ChessClock whiteTime={whiteTime} blackTime={blackTime} activeColor={activeClockColor} isGameOver={isGameOver} onTimeOut={handleTimeOut} setWhiteTime={setWhiteTime} setBlackTime={setBlackTime} unlimited={unlimited} />
        {isGameOver && (
          <Button className="mt-4" onClick={resetAll}><RotateCcw className="h-4 w-4 mr-2" /> New Game</Button>
        )}
      </div>
    );
  }

  // ── GAME VIEW ──
  // Full-viewport play: board fills the entire screen height/width.
  // Sidebar shrinks to a narrow column on desktop and collapses below on mobile.
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="game-play-area px-1 sm:px-3 pb-24 lg:pb-3">
        <div className="game-play-grid max-w-[1800px] mx-auto">
          {/* Board + Clocks — fills the full viewport */}
          <div className="game-board-column flex flex-col items-center">
            <div className={`${BOARD_CONTAINER_CLASS} space-y-1.5`}>
            {/* Opponent info */}
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card/80 px-3 py-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-muted/50 flex items-center justify-center text-xs">
                  {boardFlipped ? "♔" : "♚"}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground flex items-center"><CountryFlag {...(opponentProfile?.country !== undefined ? { country: opponentProfile.country } : {})} {...(opponentProfile?.country_flag !== undefined ? { country_flag: opponentProfile.country_flag } : {})} />{opponentProfile?.display_name || "Opponent"}</p>
                  <p className="text-[10px] text-muted-foreground">{opponentProfile?.rating || "?"} ELO</p>
                </div>
              </div>
              {!unlimited && (
                <span className={`font-mono text-lg font-bold ${(boardFlipped ? whiteTime : blackTime) <= 30 ? "text-destructive" : "text-foreground"}`}>
                  {formatClock(boardFlipped ? whiteTime : blackTime)}
                </span>
              )}
            </div>

            {/* Opening name banner — instant, offline detection */}
            {detectedOpening && (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-1.5">
                <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="text-[11px] sm:text-xs font-medium text-primary truncate">
                  <span className="font-mono opacity-70 mr-1.5">{detectedOpening.eco}</span>
                  {detectedOpening.name}
                </span>
              </div>
            )}

            {/* Board — same component & sizing used everywhere on the site,
                so it always picks up the user's chosen piece set + theme. */}
            <div
              ref={boardFocusRef}
              className="relative w-full flex justify-center"
              onContextMenu={(e) => {
                // Right-click anywhere on the board cancels a queued premove
                // (Chess.com-style). We always preventDefault so the native
                // context menu never appears over the board.
                e.preventDefault();
                if (premove) {
                  setPremove(null);
                  setSelectedSquare(null);
                  setLegalMoves([]);
                }
              }}
            >
              <ChessBoard
                game={game}
                flipped={boardFlipped}
                selectedSquare={selectedSquare}
                legalMoves={legalMoves}
                lastMove={lastMove}
                isGameOver={isGameOver}
                isPlayerTurn={onlineStatus === "playing" && game.turn() === myColor}
                hintSquare={null}
                onSquareClick={handleSquareClick}
                premove={premove}
                className={BOARD_CONTAINER_CLASS}
              />
              <GameStatusOverlay
                kind={(() => {
                  // When the game is finished, ALWAYS trust the server's result/end_reason.
                  // Never fall back to local chess.js state — it can briefly say "checkmate"
                  // for a position that actually ended by draw agreement / resignation / timeout,
                  // which caused the "checkmate flashes before draw" bug.
                  if (onlineStatus === "finished") {
                    // Suppress the small banner — the GameOverOverlay below now covers all
                    // decisive endings (checkmate / draw / resign / timeout) directly over the board.
                    return null;
                  }
                  if (timeoutWinner) return null;
                  if (game.isCheckmate()) return "checkmate";
                  if (game.isDraw() || game.isStalemate()) return "draw";
                  if (game.isCheck()) return "check";
                  return null;
                })()}
                {...(isGameOver ? { subtitle: statusText } : {})}
              />

              {/* End-of-game overlay — covers the board only (not full screen).
                  Shows "You Won" / "You Lost" / "Draw" with the reason underneath. */}
              {isGameOver && onlineStatus === "finished" && onlineGame?.result && (
                <GameOverOverlay
                  type={
                    onlineGame.result === "1/2-1/2"
                      ? "draw"
                      : endReason === "resignation"
                      ? "resign"
                      : endReason === "timeout"
                      ? "timeout"
                      : "checkmate"
                  }
                  winner={
                    onlineGame.result === "1-0"
                      ? "white"
                      : onlineGame.result === "0-1"
                      ? "black"
                      : null
                  }
                  reason={statusText}
                  {...(myColor === "w" ? { myColor: "white" as const } : myColor === "b" ? { myColor: "black" as const } : {})}
                />
              )}
            </div>

            {/* Mobile-only Resign / Draw row — directly under the board for one-tap access. */}
            {!isGameOver && onlineStatus === "playing" && (
              <div className="lg:hidden flex gap-2 pt-0.5">
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1 h-9 gap-1"
                  disabled={isResigning}
                  onClick={handleResignNow}
                >
                  <Flag className="h-3.5 w-3.5" /> {isResigning ? "Resigning…" : "Resign"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 gap-1"
                  onClick={offerDraw}
                  disabled={drawOfferedByMe || drawOfferedByOpponent || drawOffersUsed >= DRAW_OFFER_LIMIT}
                  title={drawOffersUsed >= DRAW_OFFER_LIMIT ? "Draw offer limit reached" : undefined}
                >
                  <Handshake className="h-3.5 w-3.5" />
                  {drawOfferedByMe ? "Offered…" : drawOffersUsed >= DRAW_OFFER_LIMIT ? "Draw ✕" : `Draw (${DRAW_OFFER_LIMIT - drawOffersUsed})`}
                </Button>
              </div>
            )}

            {/* Player info */}
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card/80 px-3 py-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-xs">
                  {boardFlipped ? "♚" : "♔"}
                </div>
                <div>
                  <p className="text-sm font-medium text-primary flex items-center"><CountryFlag country={(profile as any)?.country} country_flag={(profile as any)?.country_flag} />{profile?.display_name || "You"}</p>
                  <p className="text-[10px] text-muted-foreground">{profile?.rating || 1200} ELO</p>
                </div>
              </div>
              {!unlimited && (
                <span className={`font-mono text-lg font-bold ${(boardFlipped ? blackTime : whiteTime) <= 30 ? "text-destructive" : "text-foreground"}`}>
                  {formatClock(boardFlipped ? blackTime : whiteTime)}
                </span>
              )}
            </div>


            {/* Clock ticker — logic only, hidden from view.
                The visible clocks are rendered inline next to each player's name
                above and below the board for a cleaner, more professional layout. */}
            <div className="sr-only" aria-hidden="true">
              <ChessClock
                whiteTime={whiteTime} blackTime={blackTime}
                activeColor={activeClockColor} isGameOver={isGameOver}
                onTimeOut={handleTimeOut}
                setWhiteTime={setWhiteTime} setBlackTime={setBlackTime}
                unlimited={unlimited}
              />
            </div>
            </div>
          </div>

          {/* Sidebar: Status, Moves, Chat, Controls */}
          <div className="game-sidebar space-y-3">
            {/* Status */}
            <div className={`rounded-xl border p-3 text-center text-sm font-medium ${isGameOver ? "border-primary/30 bg-primary/5 text-primary" : "border-border/50 bg-card/80 text-foreground"}`}>
              {statusText}
            </div>

            {/* Premove indicator — shown while a queued premove is pending.
                Right-click the board (or click the queued from-square) to cancel. */}
            {premove && !isGameOver && (
              <div className="rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-2 flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-1">
                <span className="text-xs font-medium text-blue-400">
                  ⚡ Premove: <span className="font-mono">{premove.from} → {premove.to}</span>
                </span>
                <button
                  onClick={() => { setPremove(null); setSelectedSquare(null); setLegalMoves([]); }}
                  className="text-[10px] text-blue-300/80 hover:text-blue-200 underline"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Move History */}
            <div className="rounded-xl border border-border/50 bg-card/80 p-3 max-h-48 overflow-y-auto">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Moves</p>
              <div className="flex flex-wrap gap-1">
                {moveHistory.map((san, i) => (
                  <span key={i} className="text-xs font-mono text-foreground">
                    {i % 2 === 0 && <span className="text-muted-foreground mr-0.5">{Math.floor(i / 2) + 1}.</span>}
                    {san}
                  </span>
                ))}
                {moveHistory.length === 0 && <span className="text-xs text-muted-foreground">No moves yet</span>}
              </div>
            </div>

            {/* Draw Offer — fixed floating chip so the page never shifts when offered.
                Positioned next to the board (top-right of viewport on desktop, top on mobile). */}
            {drawOfferedByOpponent && !isGameOver && (
              <div className="fixed top-20 left-1/2 -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0 z-50 rounded-xl border border-primary/40 bg-card/95 backdrop-blur-md shadow-2xl p-3 w-[min(92vw,320px)] space-y-2 animate-in fade-in slide-in-from-top-2">
                <p className="text-sm font-medium text-primary">Opponent offers a draw</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="default" className="flex-1" onClick={acceptDraw}>Accept</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={declineDraw}>Decline</Button>
                </div>
              </div>
            )}

            {/* Game Controls */}
            {!isGameOver && onlineStatus === "playing" && (
              <div className="flex flex-wrap gap-2">
                <Button variant="destructive" size="sm" className="flex-1 min-w-[100px] gap-1" disabled={isResigning} onClick={handleResignNow}>
                  <Flag className="h-3.5 w-3.5" /> {isResigning ? "Resigning…" : "Resign"}
                </Button>
                {(onlineGame?.move_number ?? 0) === 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 min-w-[100px] gap-1"
                    onClick={async () => {
                      const r = await abortGame();
                      if (!r.ok) {
                        toast({ title: "Cannot abort", description: r.error === "moves_played" ? "Moves have already been played." : "Try again.", variant: "destructive" });
                      } else {
                        toast({ title: "Game aborted", description: "No rating change." });
                      }
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Abort
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 min-w-[100px] gap-1"
                  onClick={offerDraw}
                  disabled={drawOfferedByMe || drawOfferedByOpponent || drawOffersUsed >= DRAW_OFFER_LIMIT}
                  title={drawOffersUsed >= DRAW_OFFER_LIMIT ? "Draw offer limit reached" : undefined}
                >
                  <Handshake className="h-3.5 w-3.5" />
                  {drawOfferedByMe ? "Draw offered…" : drawOffersUsed >= DRAW_OFFER_LIMIT ? "Draw limit reached" : `Offer Draw (${DRAW_OFFER_LIMIT - drawOffersUsed} left)`}
                </Button>
                <Button variant="outline" size="sm" className="gap-1" onClick={() => setFocusMode(true)}>
                  <Eye className="h-3.5 w-3.5" /> Focus
                </Button>
              </div>
            )}

            {isGameOver && ratingResult && (
              <RatingChange result={ratingResult} ratingType="online" />
            )}

            {isGameOver && (
              <div className="space-y-2">
                {/* Rematch — accept incoming offer, or send our own */}
                {rematchOfferedByOpponent ? (
                  <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 space-y-2">
                    <p className="text-xs font-medium text-primary text-center">Opponent wants a rematch</p>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1" onClick={acceptRematch} disabled={rematchInProgress}>
                        {rematchInProgress ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Accept Rematch"}
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1" onClick={declineRematch} disabled={rematchInProgress}>
                        Decline
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full border-primary/50 hover:bg-primary/10"
                    onClick={() => {
                      trackRetention("rematch_click", { surface: "online_game_over" });
                      offerRematch();
                    }}
                    disabled={rematchOfferedByMe || rematchInProgress}
                  >
                    <Swords className="h-4 w-4 mr-2 text-primary" />
                    {rematchOfferedByMe ? "Rematch offered…" : "Rematch"}
                  </Button>
                )}
                <ComeBackTomorrowCard />
                <Button className="w-full h-12 text-base font-bold" onClick={playAgain}>
                  <Zap className="h-4 w-4 mr-2" /> Play Again
                </Button>
                <Button variant="outline" className="w-full" onClick={resetAll}>
                  <RotateCcw className="h-4 w-4 mr-2" /> New Opponent
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/challenge">Invite Friend</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/profile">View Profile</Link>
                  </Button>
                </div>
                {onlineGame?.id && (
                  <Button asChild variant="outline" className="w-full border-primary/40 hover:bg-primary/5">
                    <Link to={`/analysis?game=${onlineGame.id}`}>
                      <Sparkles className="h-4 w-4 mr-2 text-primary" />
                      Game Review
                    </Link>
                  </Button>
                )}
              </div>
            )}

            {/* Chat */}
            <div className="rounded-xl border border-border/50 bg-card/80 p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Chat</p>
              <div className="space-y-1 max-h-32 overflow-y-auto mb-2">
                {hideBlocked(chatMessages, (x) => x.user_id, blocked, user?.id).filter(m => !m.message.startsWith("__")).map(msg => (
                  <div key={msg.id} className={`flex items-start gap-1 text-xs ${msg.user_id === user?.id ? "text-primary" : "text-foreground"}`}>
                    <span className="min-w-0 flex-1 break-words"><span className="font-medium">{msg.user_id === user?.id ? "You" : "Opponent"}:</span> {msg.message}</span>
                    <UserContentMenu userId={msg.user_id} source="game_chat" contentId={msg.id} excerpt={msg.message} name="your opponent" />
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">In-game chat</span>
                <VoiceChatPanel roomId={onlineGame?.id ?? null} userId={user?.id ?? null} />
              </div>
              <QuickChat
                disabled={!user || !onlineGame}
                onSend={async (msg) => {
                  if (!user || !onlineGame) return;
                  await supabase.from("game_messages").insert({
                    game_id: onlineGame.id, user_id: user.id, message: msg,
                  });
                }}
              />
              <div className="flex gap-1.5 mt-2">
                <Input value={chatInput} onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  placeholder="Type a message…" className="h-8 text-xs" />
                <Button size="sm" variant="outline" onClick={sendChat} className="h-8 px-2">
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <PromotionDialog
        isOpen={!!pendingPromotion}
        color={(myColor || "w") as "w" | "b"}
        onSelect={handlePromotionSelect}
        onCancel={() => setPendingPromotion(null)}
      />
      {/* Fullscreen end-of-game overlay disabled — end state now renders directly over the board
          via GameOverOverlay so it doesn't black out the whole screen. */}

    </div>
  );
};

function formatClock(seconds: number): string {
  if (seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default PlayOnline;
