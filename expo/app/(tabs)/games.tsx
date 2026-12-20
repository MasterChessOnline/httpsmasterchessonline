import { useRouter } from "expo-router";
import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { type FinishedGame, useGames } from "@/lib/games";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

const DAY = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

export default function GamesScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const games = useGames();

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={games}
      keyExtractor={(game) => game.id}
      contentContainerStyle={{
        ...readable,
        flexGrow: 1,
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.item,
        paddingBottom: clearance + space.group,
      }}
      ListHeaderComponent={
        <Text accessibilityRole="header" className="px-margin pb-item text-[34px] font-bold text-foreground" style={{ lineHeight: 41 }}>
          Games
        </Text>
      }
      ListEmptyComponent={
        <EmptyState
          title="No games yet"
          description="Every game you finish is kept here with its result."
          action={{ label: "Play a game", onPress: () => router.navigate("/bots") }}
        />
      }
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => <GameRow game={item} />}
    />
  );
}

function Separator() {
  return <View className="ml-[84px] h-hairline bg-border" />;
}

function GameRow({ game }: { game: FinishedGame }) {
  return (
    <View
      className="min-h-[64px] flex-row items-center px-margin"
      accessible
      accessibilityLabel={`${game.score} against ${game.botName}, ${game.reason}, ${game.moves} moves`}
    >
      <Text
        className={game.result === "win" ? "w-[64px] text-[17px] font-bold text-primary" : "w-[64px] text-[17px] font-bold text-foreground"}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {game.score}
      </Text>
      <View className="flex-1">
        <Text className="text-[17px] font-semibold text-foreground">{game.botName}</Text>
        <Text className="text-[15px] text-muted-foreground">
          {game.reason}, {game.moves} {game.moves === 1 ? "move" : "moves"}
        </Text>
      </View>
      <Text className="text-[15px] text-muted-foreground">{DAY.format(new Date(game.endedAt))}</Text>
    </View>
  );
}
