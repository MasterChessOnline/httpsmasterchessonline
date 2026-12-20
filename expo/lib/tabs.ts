import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { palette } from "./theme";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

export const tabs: readonly AppTab[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "bots", title: "Bots", sf: { default: "crown", selected: "crown.fill" }, md: "chess", web: "chess" },
  {
    name: "games",
    title: "Games",
    sf: { default: "list.bullet.rectangle", selected: "list.bullet.rectangle.fill" },
    md: "receipt_long",
    web: "receipt_long",
  },
  { name: "account", title: "Account", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const accent = palette.dark.primary;
export const accentTint = palette.dark.secondary;
