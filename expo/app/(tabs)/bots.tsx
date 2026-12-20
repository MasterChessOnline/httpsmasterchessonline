import { Chess, type Square } from "chess.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, type ScrollViewInstance, useWindowDimensions, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Board, type BoardPiece } from "@/components/Board";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { BOTS, botById } from "@/lib/bots";
import { type Outcome, outcomeFor, pickMove } from "@/lib/engine";
import { addGame, readCurrentGame, removeGame, writeCurrentGame } from "@/lib/games";
import { impact, success, tick } from "@/lib/haptics";
import { READABLE_WIDTH } from "@/lib/layout";
import { space } from "@/lib/theme";

const RESIGNED: Outcome = { result: "loss", reason: "You resigned", score: "0–1" };

export default function PlayScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { width, height } = useWindowDimensions();
  const toast = useToast();

  const game = useRef(new Chess()).current;
  const [, setVersion] = useState(0);
  const [botId, setBotId] = useState(BOTS[1]?.id ?? "pawn-pablo");
  const [selected, setSelected] = useState<Square | null>(null);
  const [resigned, setResigned] = useState(false);
  const [ready, setReady] = useState(false);
  const recorded = useRef(false);
  const sheet = useRef<ScrollViewInstance>(null);

  const bot = botById(botId);
  const history = game.history({ verbose: true });
  const outcome = resigned ? RESIGNED : outcomeFor(game);
  const playerToMove = game.turn() === "w" && !outcome;
  const botToMove = game.turn() === "b" && !outcome && ready;

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  // A game left midway is waiting where it was.
  useEffect(() => {
    let alive = true;
    readCurrentGame().then((saved) => {
      if (!alive) return;
      if (saved) {
        setBotId(botById(saved.botId).id);
        if (saved.pgn) {
          try {
            game.loadPgn(saved.pgn);
          } catch {
            game.reset();
          }
        }
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [game]);

  const persist = useCallback(
    (nextBotId: string) => writeCurrentGame({ botId: nextBotId, pgn: game.history().length > 0 ? game.pgn() : "" }),
    [game],
  );

  // The opponent answers after a short pause, so its move is seen arriving.
  const fen = game.fen();
  useEffect(() => {
    if (!botToMove) return;
    const timer = setTimeout(() => {
      const san = pickMove(fen, bot.level);
      if (!san) return;
      game.move(san);
      impact();
      persist(bot.id);
      refresh();
    }, 450);
    return () => clearTimeout(timer);
  }, [botToMove, fen, bot, game, persist, refresh]);

  // A finished game goes on the scoresheet once.
  useEffect(() => {
    if (!outcome || resigned || recorded.current) return;
    recorded.current = true;
    addGame({
      botId: bot.id,
      botName: bot.name,
      botRating: bot.rating,
      result: outcome.result,
      score: outcome.score,
      reason: outcome.reason,
      moves: Math.ceil(game.history().length / 2),
      pgn: game.pgn(),
    });
    writeCurrentGame({ botId: bot.id, pgn: "" });
    if (outcome.result === "win") success();
  }, [outcome, resigned, bot, game]);

  useEffect(() => {
    sheet.current?.scrollToEnd({ animated: true });
  }, [history.length]);

  // An opponent picked on Home sits down here, unless a game is already under way.
  const { bot: wanted } = useLocalSearchParams<{ bot?: string }>();
  const started = history.length > 0;
  useEffect(() => {
    if (!ready || !wanted || started) return;
    const next = botById(wanted).id;
    setBotId(next);
    writeCurrentGame({ botId: next, pgn: "" });
  }, [ready, wanted, started]);

  const targets = useMemo(
    () => (selected ? game.moves({ square: selected, verbose: true }).map((move) => move.to) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, fen],
  );

  function onSquarePress(square: Square) {
    if (!playerToMove) return;
    if (selected && targets.includes(square)) {
      game.move({ from: selected, to: square, promotion: "q" });
      setSelected(null);
      impact();
      persist(bot.id);
      refresh();
      return;
    }
    const piece = game.get(square);
    if (piece && piece.color === "w") {
      setSelected(square === selected ? null : square);
      tick();
    } else {
      setSelected(null);
    }
  }

  function takeBack() {
    game.undo();
    if (game.turn() === "b") game.undo();
    setSelected(null);
    tick();
    persist(bot.id);
    refresh();
  }

  function resign() {
    const record = addGame({
      botId: bot.id,
      botName: bot.name,
      botRating: bot.rating,
      result: "loss",
      score: RESIGNED.score,
      reason: "Resigned",
      moves: Math.ceil(game.history().length / 2),
      pgn: game.pgn(),
    });
    recorded.current = true;
    setResigned(true);
    setSelected(null);
    writeCurrentGame({ botId: bot.id, pgn: "" });
    toast.show({
      message: "Game resigned",
      action: {
        label: "Undo",
        onPress: () => {
          removeGame(record.id);
          recorded.current = false;
          setResigned(false);
          persist(bot.id);
        },
      },
    });
  }

  function playAgain() {
    game.reset();
    recorded.current = false;
    setResigned(false);
    setSelected(null);
    persist(bot.id);
    refresh();
  }

  function chooseBot(id: string) {
    setBotId(id);
    tick();
    writeCurrentGame({ botId: id, pgn: "" });
  }

  const boardSize = Math.max(240, Math.min(width, READABLE_WIDTH, height - 330));
  const last = history[history.length - 1];
  const checkSquare = game.inCheck() ? kingSquare(game.board(), game.turn()) : null;
  const pairs: { number: number; white: string; black: string | undefined }[] = [];
  for (let i = 0; i < history.length; i += 2) {
    const white = history[i];
    if (white) pairs.push({ number: i / 2 + 1, white: white.san, black: history[i + 1]?.san });
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.item,
        paddingBottom: clearance + space.group,
        alignItems: "center",
      }}
    >
      <View style={{ width: boardSize }} className="flex-row items-center gap-item px-margin pb-item">
        <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-secondary">
          <Text className="font-semibold text-foreground">{bot.name.charAt(0)}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[17px] font-semibold text-foreground">{bot.name}</Text>
          <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {bot.rating}
          </Text>
        </View>
        {botToMove ? <Text className="text-[15px] text-muted-foreground">Thinking…</Text> : null}
      </View>

      <Board
        position={game.board() as BoardPiece[][]}
        size={boardSize}
        selected={selected}
        targets={targets}
        lastMove={last ? { from: last.from, to: last.to } : null}
        checkSquare={checkSquare}
        disabled={!playerToMove}
        onSquarePress={onSquarePress}
      />

      <View style={{ width: boardSize }} className="flex-row items-center px-margin pt-item">
        <Text className="flex-1 text-[17px] font-semibold text-foreground">You</Text>
        {playerToMove ? (
          <Text className="text-[15px] font-semibold text-primary">{game.inCheck() ? "Check. Your move" : "Your move"}</Text>
        ) : null}
      </View>

      <View style={{ width: boardSize }} className="pt-group">
        {outcome ? (
          <View className="items-center gap-stack px-margin">
            <Text
              className={outcome.result === "win" ? "text-primary" : "text-foreground"}
              style={{ fontSize: 64, lineHeight: 76, fontWeight: "700", fontVariant: ["tabular-nums"], letterSpacing: -1 }}
              accessibilityLabel={`Result ${outcome.score}`}
            >
              {outcome.score}
            </Text>
            <Text className="text-center text-[17px] text-foreground">
              {outcome.result === "win"
                ? `${outcome.reason}. You beat ${bot.name}.`
                : outcome.result === "loss"
                  ? `${outcome.reason}. ${bot.name} wins this one.`
                  : `Draw. ${outcome.reason}.`}
            </Text>
            <Button className="mt-item min-h-[52px] self-stretch" onPress={playAgain}>
              Play again
            </Button>
            <Text className="pt-group text-[13px] font-semibold text-muted-foreground" style={{ letterSpacing: 4 }}>
              MASTERCHESS
            </Text>
          </View>
        ) : history.length === 0 ? (
          <View className="gap-item">
            <Text className="px-margin text-[15px] text-muted-foreground">Opponent</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
              {BOTS.map((option) => {
                const active = option.id === bot.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => chooseBot(option.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`${option.name}, rated ${option.rating}`}
                    className={
                      active
                        ? "min-h-[56px] justify-center rounded-control bg-primary px-4 active:opacity-80"
                        : "min-h-[56px] justify-center rounded-control bg-secondary px-4 active:opacity-80"
                    }
                  >
                    <Text className={active ? "text-[15px] font-semibold text-primary-foreground" : "text-[15px] font-semibold text-foreground"}>
                      {option.name}
                    </Text>
                    <Text
                      className={active ? "text-[13px] text-primary-foreground" : "text-[13px] text-muted-foreground"}
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {option.rating}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : (
          <View className="gap-inset">
            <ScrollView
              ref={sheet}
              horizontal
              showsHorizontalScrollIndicator={false}
              accessibilityLabel="Moves played"
              contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.inset, alignItems: "center", minHeight: 44 }}
            >
              {pairs.map((pair) => (
                <View key={pair.number} className="flex-row gap-stack">
                  <Text className="text-[17px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    {pair.number}.
                  </Text>
                  <Text className="text-[17px] font-semibold text-foreground">{pair.white}</Text>
                  {pair.black ? <Text className="text-[17px] font-semibold text-foreground">{pair.black}</Text> : null}
                </View>
              ))}
            </ScrollView>
            <View className="flex-row gap-item px-margin">
              <Button variant="tinted" className="min-h-[52px] flex-1" onPress={takeBack}>
                Take back
              </Button>
              <Button variant="ghost" className="min-h-[52px] flex-1" onPress={resign}>
                Resign
              </Button>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function kingSquare(board: ReturnType<Chess["board"]>, color: "w" | "b"): Square | null {
  for (const row of board) {
    for (const piece of row) {
      if (piece && piece.type === "k" && piece.color === color) return piece.square;
    }
  }
  return null;
}
