import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SiteView } from "@/components/SiteView";
import { sitePage, useSiteUrl } from "@/lib/site";

/** One part of masterchess.live (online play, puzzles, the shop…), opened from Home. */
export default function SiteScreen() {
  const { path } = useLocalSearchParams<{ path?: string; title?: string }>();
  const insets = useSafeAreaInsets();
  const home = useSiteUrl();

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      {home ? (
        <SiteView url={sitePage(home, path ?? "/")} />
      ) : (
        <View className="flex-1 gap-item px-margin pt-item" accessibilityLabel="Loading MasterChess">
          <View className="h-[44px] rounded-control bg-muted" />
          <View className="h-[220px] rounded-control bg-muted" />
          <View className="h-[120px] rounded-control bg-muted" />
        </View>
      )}
    </View>
  );
}
