import { Chess } from "chess.js";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useIsFocused, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Platform, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Button } from "@/components/ui/Button";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { type GetMeOutput, getMe } from "@/lib/api.gen";
import { BOTS, type Bot, botById } from "@/lib/bots";
import { type FinishedGame, readCurrentGame, useGames } from "@/lib/games";
import { tick } from "@/lib/haptics";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { display, hairline, space, useThemeColors } from "@/lib/theme";

const HERO = require("../../assets/home-hero.jpg");

// Each opponent stands on a square of the board, weakest piece first.
const PIECES: Record<string, number> = {
  "rookie-rosa": require("../../assets/pieces/wP.svg"),
  "pawn-pablo": require("../../assets/pieces/bN.svg"),
  "tactic-tanvi": require("../../assets/pieces/wB.svg"),
  "calm-camille": require("../../assets/pieces/bQ.svg"),
};

type SitePlace = { title: string; path: string; symbol: Parameters<typeof symbolProps>[0] };

// The parts of masterchess.live the app opens whole, most played first.
const PLACES: readonly SitePlace[] = [
  { title: "Play online", path: "/play/online", symbol: "person.2" },
  { title: "Puzzles", path: "/puzzles", symbol: "puzzlepiece" },
  { title: "Endgames", path: "/endgames", symbol: "flag" },
  { title: "Analysis", path: "/analysis", symbol: "chart.line.uptrend.xyaxis" },
  { title: "Prep Scout", path: "/prep", symbol: "magnifyingglass" },
  { title: "Shop", path: "/shop", symbol: "bag" },
];

const TILE = 132;

type Waiting = { bot: Bot; move: number };

export default function HomeScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const focused = useIsFocused();
  const enter = useEntrance("home");
  const games = useGames();
  const { session } = useSession();
  const signedIn = session !== null;

  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [lastBot, setLastBot] = useState<Bot>(() => botById(undefined));
  const [me, setMe] = useState<GetMeOutput | null>(null);

  // A game left midway is offered first, every time Home comes back into view.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      readCurrentGame().then((saved) => {
        if (!alive) return;
        const bot = botById(saved?.botId);
        setLastBot(bot);
        if (!saved?.pgn) return setWaiting(null);
        try {
          const game = new Chess();
          game.loadPgn(saved.pgn);
          const plies = game.history().length;
          setWaiting(plies > 0 && !game.isGameOver() ? { bot, move: Math.floor(plies / 2) + 1 } : null);
        } catch {
          setWaiting(null);
        }
      });
      if (signedIn) {
        getMe()
          .then((profile) => alive && setMe(profile))
          .catch(() => {});
      } else {
        setMe(null);
      }
      return () => {
        alive = false;
      };
    }, [signedIn]),
  );

  const column = Math.min(width, READABLE_WIDTH);
  const heroHeight = Math.round(Math.min(column, 480));

  const play = (botId?: string) => {
    tick();
    router.navigate(botId ? { pathname: "/bots", params: { bot: botId } } : "/bots");
  };
  const open = (place: SitePlace) => router.push({ pathname: "/site", params: { path: place.path, title: place.title } });

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? clearance + space.group : insets.bottom + space.hero,
      }}
    >
      {focused ? <StatusBar style="light" /> : null}

      {/* The board at night, to the edges; the ground rises through it to carry the headline. */}
      <View style={{ height: heroHeight }}>
        <Image
          source={HERO}
          contentFit="cover"
          contentPosition="top"
          transition={200}
          accessible={false}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <LinearGradient
          colors={["rgba(13,11,8,0.55)", "rgba(13,11,8,0)", "rgba(13,11,8,0)", c.background]}
          locations={[0, 0.22, 0.5, 0.92]}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <View style={[readable, { flex: 1, paddingTop: insets.top + space.item }]} className="px-margin">
          <Text
            accessibilityLabel="MasterChess"
            className="text-primary"
            style={{ fontFamily: display.bold, fontSize: 15, lineHeight: 20, letterSpacing: 5 }}
          >
            MASTERCHESS
          </Text>
          <Animated.View entering={enter(0)} style={{ flex: 1, justifyContent: "flex-end" }}>
            <Text
              accessibilityRole="header"
              className="text-foreground"
              style={{ fontFamily: display.semibold, fontSize: 46, lineHeight: 50, letterSpacing: -0.5 }}
            >
              {waiting ? "Your move." : "The board is set."}
            </Text>
            <Text className="pt-stack text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              {waiting ? `Move ${waiting.move} against ${waiting.bot.name}` : `${lastBot.name} is waiting, rated ${lastBot.rating}`}
            </Text>
          </Animated.View>
        </View>
      </View>

      {/* Reanimated's views take no className: spacing sits on the plain views inside them. */}
      <Animated.View entering={enter(1)}>
        <View style={readable} className="px-margin pt-margin">
          <Button className="min-h-[56px] rounded-full" onPress={() => play(waiting ? undefined : lastBot.id)}>
            {waiting ? "Continue game" : `Play ${lastBot.name}`}
          </Button>
        </View>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <View style={readable} className="px-margin pb-item pt-pause">
          <SectionTitle>Choose your opponent</SectionTitle>
        </View>
        <Shelf
          data={BOTS}
          keyExtractor={(bot) => bot.id}
          itemWidth={TILE}
          accessibilityLabel="Opponents"
          renderItem={(bot, i) => (
            <Pressable
              onPress={() => play(bot.id)}
              accessibilityRole="button"
              accessibilityLabel={`Play ${bot.name}, rated ${bot.rating}`}
              className="gap-stack active:opacity-80"
            >
              <View
                className="items-center justify-center rounded-card"
                style={{
                  width: TILE,
                  height: TILE,
                  backgroundColor: i % 2 === 0 ? c.boardDark : c.boardLight,
                  borderWidth: hairline,
                  borderColor: "rgba(255,255,255,0.12)",
                }}
              >
                <Image source={PIECES[bot.id]} contentFit="contain" style={{ width: 92, height: 92 }} accessible={false} />
              </View>
              <View>
                <Text className="text-[17px] font-semibold text-foreground">{bot.name}</Text>
                <Text className="text-[15px] text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                  {bot.rating}
                </Text>
              </View>
            </Pressable>
          )}
        />
      </Animated.View>

      <View style={readable} className="px-margin pt-pause">
        <SectionTitle>Master Token</SectionTitle>
        <TokenRun days={me?.tokenDays ?? 0} />
        <Text className="pt-item text-[17px] text-foreground" style={{ lineHeight: 22 }}>
          {me
            ? me.tokenDays >= 7
              ? "7 of 7 days done. Your free shop and PGN courses are ready to claim."
              : `${me.tokenDays} of 7 days done. Today: ${Math.min(60, Math.floor(me.tokenSecondsToday / 60))} of 60 minutes on masterchess.live.`
            : "Play an hour a day on masterchess.live, 7 days in a row. The whole shop is yours, plus PGN courses."}
        </Text>
        {me ? (
          me.tokenDays >= 7 ? (
            <Button variant="tinted" className="mt-item min-h-[52px] rounded-full" onPress={() => open({ title: "Shop", path: "/shop", symbol: "bag" })}>
              Claim in the shop
            </Button>
          ) : null
        ) : (
          <Button variant="tinted" className="mt-item min-h-[52px] rounded-full" onPress={() => router.navigate("/account")}>
            {signedIn ? "See my account" : "Sign in to count your days"}
          </Button>
        )}
      </View>

      <View style={readable} className="pt-pause">
        <View className="px-margin pb-stack">
          <SectionTitle>More on MasterChess</SectionTitle>
        </View>
        {PLACES.map((place, i) => (
          <View key={place.path}>
            {i > 0 ? <View className="h-hairline bg-border" style={{ marginLeft: space.margin + 28 + space.item }} /> : null}
            <Pressable
              onPress={() => open(place)}
              accessibilityRole="button"
              accessibilityLabel={place.title}
              className="min-h-[56px] flex-row items-center gap-item px-margin active:bg-secondary"
            >
              <View style={{ width: 28 }} className="items-center">
                <SymbolView {...symbolProps(place.symbol)} size={22} tintColor={c.primary} />
              </View>
              <Text className="flex-1 text-[17px] text-foreground">{place.title}</Text>
              <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />
            </Pressable>
          </View>
        ))}
      </View>

      {games.length > 0 ? (
        <View style={readable} className="pt-pause">
          <View className="px-margin pb-stack">
            <SectionTitle>Last games</SectionTitle>
          </View>
          {games.slice(0, 3).map((game, i) => (
            <View key={game.id}>
              {i > 0 ? <View className="h-hairline bg-border" style={{ marginLeft: space.margin }} /> : null}
              <GameRow game={game} />
            </View>
          ))}
          <View className="px-margin pt-item">
            <Button variant="ghost" className="min-h-[44px] self-start px-0" onPress={() => router.navigate("/games")}>
              All games
            </Button>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="text-foreground" style={{ fontFamily: display.semibold, fontSize: 28, lineHeight: 34 }}>
      {children}
    </Text>
  );
}

/** Seven brass coins, one for each day of the run. */
function TokenRun({ days }: { days: number }) {
  return (
    <View className="flex-row justify-between pt-item" accessibilityLabel={`${Math.min(days, 7)} of 7 days done`}>
      {Array.from({ length: 7 }, (_, i) => {
        const done = i < days;
        return (
          <View
            key={i}
            className={done ? "items-center justify-center rounded-full bg-primary" : "items-center justify-center rounded-full border border-primary/60 bg-primary/10"}
            style={{ width: 42, height: 42 }}
          >
            <Text
              className={done ? "text-primary-foreground" : "text-primary"}
              style={{ fontFamily: display.bold, fontSize: 22, lineHeight: 26, fontVariant: ["lining-nums", "tabular-nums"] }}
            >
              {i + 1}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function GameRow({ game }: { game: FinishedGame }) {
  return (
    <View
      className="min-h-[56px] flex-row items-center gap-item px-margin"
      accessibilityLabel={`${game.score} against ${game.botName}, ${game.moves} moves`}
    >
      <Text
        className={game.result === "win" ? "text-primary" : "text-foreground"}
        style={{ width: 52, fontFamily: display.bold, fontSize: 22, lineHeight: 28, fontVariant: ["lining-nums", "tabular-nums"] }}
      >
        {game.score}
      </Text>
      <Text className="flex-1 text-[17px] text-foreground">{game.botName}</Text>
      <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {game.moves} {game.moves === 1 ? "move" : "moves"}
      </Text>
    </View>
  );
}
