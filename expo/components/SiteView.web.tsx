import { createElement } from "react";

import { useThemeColors } from "@/lib/theme";

/** The MasterChess site, shown whole inside the app. */
export function SiteView({ url }: { url: string }) {
  const c = useThemeColors();
  return createElement("iframe", {
    src: url,
    title: "MasterChess",
    allow: "clipboard-write; fullscreen",
    style: { flex: 1, width: "100%", height: "100%", border: "none", backgroundColor: c.background },
  });
}
