import { getShopPreview } from "@/lib/shop-previews";
import { applyBoardTheme, applyPieceStyle } from "@/lib/board-themes";
import { getSettings, saveSetting } from "@/lib/user-settings";
import type { ShopItem } from "@/lib/shop-data";

export function canEquip(item: ShopItem): boolean {
  const p = getShopPreview(item.key, item.preview);
  return (p.kind === "board" && !!p.themeKey) || p.kind === "pieces";
}

export function isEquipped(item: ShopItem): boolean {
  const p = getShopPreview(item.key, item.preview);
  const settings = getSettings();
  return p.kind === "board" ? settings.boardTheme === p.themeKey : p.kind === "pieces" ? settings["pieceStyle"] === p.style.key : false;
}

export function equipShopItem(item: ShopItem, owned: Set<string>): boolean {
  if (!owned.has(item.key)) return false;
  const p = getShopPreview(item.key, item.preview);
  if (p.kind === "board" && p.themeKey) {
    saveSetting("boardTheme", p.themeKey);
    applyBoardTheme(p.themeKey);
    return true;
  }
  if (p.kind === "pieces") {
    saveSetting("pieceStyle", p.style.key);
    applyPieceStyle(p.style.key);
    return true;
  }
  return false;
}