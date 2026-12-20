import { type ComponentType, type Ref, useEffect, useRef, useState } from "react";
import { BackHandler, Platform, View } from "react-native";
import type { WebView as WebViewInstance, WebViewProps } from "react-native-webview";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/lib/theme";
import { WebViewPackage } from "@/lib/webview";

/** The MasterChess site, shown whole inside the app. */
export function SiteView({ url }: { url: string }) {
  const c = useThemeColors();
  const web = useRef<WebViewInstance>(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Android's back button walks back through the site's pages before it leaves the tab.
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!WebViewPackage) {
    return (
      <Notice title="Update the app to open the site" body="This version of the app can't show masterchess.live yet. Bots, Games and Account work as usual." />
    );
  }
  if (failed) {
    return (
      <Notice title="MasterChess couldn't be opened" body="Check your connection and try again.">
        <Button
          className="mt-item min-h-[52px] self-stretch"
          onPress={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </Button>
      </Notice>
    );
  }

  // The package types its class for an older React; the props and the ref are the same.
  const WebView = WebViewPackage.WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebViewInstance> }>;
  return (
    <WebView
      key={attempt}
      ref={web}
      source={{ uri: url }}
      style={{ flex: 1, backgroundColor: c.background }}
      containerStyle={{ backgroundColor: c.background }}
      domStorageEnabled
      sharedCookiesEnabled
      allowsBackForwardNavigationGestures
      allowsInlineMediaPlayback
      pullToRefreshEnabled
      setSupportMultipleWindows={false}
      // Tells the site it runs inside the app, so it leaves out card payments (store rules).
      applicationNameForUserAgent="MasterChessApp"
      onShouldStartLoadWithRequest={(request) => !/^https:\/\/([a-z0-9-]+\.)?stripe\.com\//i.test(request.url)}
      onNavigationStateChange={(state) => {
        canGoBack.current = state.canGoBack;
      }}
      onError={() => setFailed(true)}
    />
  );
}

function Notice({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <View className="flex-1 items-center justify-center gap-stack bg-background px-margin">
      <Text accessibilityRole="header" className="text-center text-[22px] font-semibold text-foreground">
        {title}
      </Text>
      <Text className="text-center text-[17px] text-muted-foreground">{body}</Text>
      {children}
    </View>
  );
}
