import { describe, it, expect, beforeEach } from "vitest";
import { SHOP_ITEMS } from "./shop-data";
import { canEquip, equipShopItem, isEquipped } from "./shop-equipment";
import { getSettings } from "./user-settings";

describe("Shop ownership and equipment", () => {
  beforeEach(() => localStorage.clear());
  it("does not equip an unowned board", () => {
    const item = SHOP_ITEMS.find(i => i.key === "board:obsidian_gold");
    if (!item) throw new Error("missing catalog board");
    expect(equipShopItem(item, new Set())).toBe(false);
    expect(getSettings().boardTheme).toBeUndefined();
  });
  it("owned board is equipped and persisted", () => {
    const item = SHOP_ITEMS.find(i => i.key === "board:obsidian_gold");
    if (!item) throw new Error("missing catalog board");
    expect(equipShopItem(item, new Set([item.key]))).toBe(true);
    expect(getSettings().boardTheme).toBe("obsidian");
    expect(isEquipped(item)).toBe(true);
  });
  it("owned piece set is equipped and persisted", () => {
    const item = SHOP_ITEMS.find(i => i.key === "pieces:jade");
    if (!item) throw new Error("missing catalog piece set");
    expect(equipShopItem(item, new Set([item.key]))).toBe(true);
    expect(getSettings()["pieceStyle"]).toBe("jade");
    expect(isEquipped(item)).toBe(true);
  });
  it("does not offer unsupported effects as equippable", () => {
    const item = SHOP_ITEMS.find(i => i.key === "effect:fire");
    if (!item) throw new Error("missing effect");
    expect(canEquip(item)).toBe(false);
  });
});