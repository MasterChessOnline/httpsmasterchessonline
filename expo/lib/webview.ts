import { TurboModuleRegistry } from "react-native";
import type * as WebViewModule from "react-native-webview";

// Null in a build made before this package was added; the Home tab then says so instead of crashing at launch.
export const WebViewPackage: typeof WebViewModule | null = TurboModuleRegistry?.get("RNCWebViewModule")
  ? require("react-native-webview")
  : null;
