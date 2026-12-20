import { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { SiteView } from "@/components/SiteView";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getSite } from "@/lib/api.gen";

const SITE_FALLBACK = "https://masterchess.live/";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    getSite()
      // A preview address sits behind Lovable's own sign-in and cannot be shown inside the app: open the live site.
      .then((site) => setUrl(/\/\/(localhost|id-preview--)|-dev\.|lovableproject\.com/.test(site.homeUrl) ? SITE_FALLBACK : site.homeUrl))
      // A backend published before this operation existed answers 404: open the site's own public address then.
      .catch(() => setUrl(SITE_FALLBACK));
  }, []);

  useEffect(load, [load]);

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: Platform.OS === "web" ? clearance : 0 }}
    >
      {url ? (
        <SiteView url={url} />
      ) : failed ? (
        <View className="flex-1 items-center justify-center gap-stack px-margin">
          <Text accessibilityRole="header" className="text-center text-[22px] font-semibold text-foreground">
            MasterChess couldn't be opened
          </Text>
          <Text className="text-center text-[17px] text-muted-foreground">
            Check your connection and try again. Bots work without it.
          </Text>
          <Button className="mt-item min-h-[52px] self-stretch" onPress={load}>
            Try again
          </Button>
        </View>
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
