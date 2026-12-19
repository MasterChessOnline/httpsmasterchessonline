import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { Coins, ArrowLeft, Check, ShoppingBag, Play, Palette, Crown, BookOpen, Download, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Seo from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useCoinBalance } from "@/hooks/use-coin-balance";
import { SHOP_ITEMS, type ShopItem } from "@/lib/shop-data";
import { purchaseShopItem, getInventory } from "@/lib/coins";
import { emitReward } from "@/lib/reward-fx";
import { toast } from "@/hooks/use-toast";
import { getShopPreview } from "@/lib/shop-previews";
import { canEquip, equipShopItem, isEquipped } from "@/lib/shop-equipment";
import BoardSwatch from "@/components/previews/BoardSwatch";
import PieceSetPreview from "@/components/previews/PieceSetPreview";
import MasterTokenCard from "@/components/shop/MasterTokenCard";
import ShopLearning from "@/components/shop/ShopLearning";
import CreateAccountBanner from "@/components/CreateAccountBanner";
import shadowImg from "@/assets/home-shadow-set.jpg";

const supportedItems = SHOP_ITEMS.filter(canEquip);
type ShopTab = "all" | "board" | "pieces" | "owned" | "courses" | "pgn";
const tabs: { key: ShopTab; label: string; icon: typeof Palette }[] = [
  { key: "all", label: "Collection", icon: ShoppingBag }, { key: "board", label: "Boards", icon: Palette },
  { key: "pieces", label: "Pieces", icon: Crown }, { key: "owned", label: "My locker", icon: Check },
  { key: "courses", label: "Free courses", icon: BookOpen }, { key: "pgn", label: "Free PGN", icon: Download },
];

export default function Shop() {
  const { user, refreshProfile } = useAuth();
  const { balance, loading: balanceLoading } = useCoinBalance();
  const navigate = useNavigate();
  const [tab, setTab] = useState<ShopTab>("all");
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState<ShopItem | null>(null);
  const [, renderEquipment] = useState(0);
  const loadInventory = async () => {
    if (!user) { setOwned(new Set()); return; }
    setInventoryLoading(true); setInventoryError(false);
    try { setOwned(new Set(await getInventory(user.id))); }
    catch { setInventoryError(true); }
    finally { setInventoryLoading(false); }
  };
  useEffect(() => { void loadInventory(); }, [user?.id]);
  const items = useMemo(() => supportedItems.filter(i => tab === "owned" ? owned.has(i.key) : tab === "board" || tab === "pieces" ? i.type === tab : true), [tab, owned]);
  const equip = (item: ShopItem) => {
    if (!equipShopItem(item, owned)) return;
    renderEquipment(n => n + 1);
    toast({ title: `${item.name} equipped`, description: "Your choice is saved and ready for your next game." });
  };
  const buy = async (item: ShopItem) => {
    if (!user) { navigate("/signup"); return; }
    if (busyKey || owned.has(item.key) || balance === null) return;
    setBusyKey(item.key);
    try {
      const res = await purchaseShopItem({ key: item.key, type: item.type, price: item.price });
      if (!res.ok) { toast({ title: "Purchase failed", description: res.error || "Try again.", variant: "destructive" }); return; }
      setOwned(prev => new Set([...prev, item.key]));
      await refreshProfile(); setUnlocking(item);
      emitReward({ kind: "achievement", title: "Unlocked!", subtitle: item.name, rare: item.rarity === "legendary" });
    } catch { toast({ title: "Purchase couldn't be confirmed", description: "Refresh your locker before trying again.", variant: "destructive" }); }
    finally { setBusyKey(null); }
  };
  return <div className="min-h-screen bg-background text-foreground">
    <Seo title="MasterChess Shop — Free Courses, PGN & Chess Cosmetics" description="Collect chessboards and pieces, equip your favorite look, practice free original chess courses and download annotated PGN training packs." path="/shop" />
    <Navbar />
    <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10">
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"><ArrowLeft className="h-3.5 w-3.5" />Back home</Link>
      <header className="grid items-center gap-5 border-b border-border pb-7 sm:grid-cols-[1fr_auto]">
        <div><p className="flex items-center gap-2 text-xs font-bold uppercase text-primary"><ShoppingBag className="h-4 w-4" />MasterChess Shop</p><h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Your next upgrade.</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">Boards. Piece sets. Original chess courses in PGN format, compatible with ChessBase. Earn your Master Token with 7 consecutive days of 1-hour play for the entire cosmetic shop free, with free PGN learning included.</p></div>
        <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3"><Coins className="h-6 w-6 text-primary" /><div><p className="text-xs text-muted-foreground">MasterCoins</p><p className="text-2xl font-bold tabular-nums text-primary">{!user ? "—" : balanceLoading ? "…" : balance === null ? "Unavailable" : balance.toLocaleString()}<span className="ml-1 text-xs">MC</span></p></div></div>
      </header>
      <section className="mt-5 border-b border-border pb-5" aria-label="MasterCoins rewards">
        <p className="text-sm font-semibold">Online wins: 20–45 MC · Draws: 15 MC · Losses: 5 MC</p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Eligible games need 10 moves from each player and at least 2 minutes between the first and last move. Up to 3 rewarded games per opponent per UTC day, with a 300 MC daily cap. Abandoned games earn nothing. Local bot practice does not currently earn MC.</p>
      </section>
      <CreateAccountBanner surface="shop" headline="Create free account to get 500 coins" className="my-5" />
      <div className="mt-5"><MasterTokenCard onClaimed={() => { void loadInventory(); }} /></div>
      <section className="mb-7 grid items-center gap-5 border-y border-border py-6 sm:grid-cols-[200px_1fr_auto]">
        <img src={shadowImg} alt="Black and gold Shadow chess collection" width={1024} height={768} className="aspect-[4/3] w-full max-w-[200px] rounded-lg object-cover" loading="lazy" />
        <div><p className="text-xs font-bold uppercase text-primary">The Shadow Collection</p><h2 className="mt-2 font-display text-2xl font-bold">Own the board.</h2><p className="mt-2 text-sm text-muted-foreground">Obsidian Gold, Imperial Jade, Aurora and more. Choose your signature.</p></div>
        <Button asChild variant="outline"><Link to={user ? "/play" : "/play-guest"}><Play />Play chess</Link></Button>
      </section>
      <Tabs value={tab} onValueChange={value => { if (tabs.some(t => t.key === value)) setTab(value as ShopTab); }}>
        <TabsList className="mb-7 grid h-auto w-full grid-cols-2 gap-1 bg-muted/40 p-1 sm:grid-cols-3 lg:grid-cols-6">
          {tabs.map(t => <TabsTrigger key={t.key} value={t.key} className="min-h-11 gap-2 whitespace-normal px-2 text-xs"><t.icon className="h-4 w-4 shrink-0" />{t.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      {tab === "courses" || tab === "pgn" ? <ShopLearning view={tab} /> : <>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold">{tab === "owned" ? "Your locker" : tab === "board" ? "Chessboards" : tab === "pieces" ? "Piece sets" : "Choose your signature"}</h2><p className="text-xs text-muted-foreground">{tab === "owned" ? `${items.length} items` : "Permanent unlocks · Equip in real games"}</p></div>
        {inventoryError && <div role="alert" className="mb-5 flex items-center gap-3 text-sm text-destructive">Your locker couldn't be loaded.<Button variant="outline" size="sm" onClick={() => { void loadInventory(); }}>Try again</Button></div>}
        {tab === "owned" && !user ? <div className="border-y border-border py-10 text-center"><p className="mb-4 text-muted-foreground">Sign in to see your collection.</p><Button asChild><Link to="/login">Sign in</Link></Button></div> : tab === "owned" && inventoryLoading ? <p role="status" className="py-8 text-muted-foreground">Loading your locker…</p> : tab === "owned" && items.length === 0 ? <div className="border-y border-border py-10 text-center"><p className="mb-4 text-muted-foreground">Your collection starts with your first unlock.</p><Button onClick={() => setTab("all")}>Explore collection</Button></div> : <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map(item => {
            const own = owned.has(item.key); const equipped = own && isEquipped(item); const affordable = balance !== null && balance >= item.price;
            return <article key={item.key} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/50">
              <div className="flex min-h-9 items-center justify-between gap-1 px-3 py-2 text-[10px] font-bold uppercase"><span className="text-primary">{item.rarity}</span>{own && <span className="flex items-center gap-1 text-secondary"><Check className="h-3 w-3" />{equipped ? "Equipped" : "Owned"}</span>}</div>
              <div className="flex h-32 items-center justify-center bg-background/50 p-3"><ItemPreview item={item} /></div>
              <div className="flex flex-1 flex-col p-3"><h3 className="min-h-10 text-sm font-bold leading-5">{item.name}</h3>{item.blurb && <p className="mt-1 min-h-8 text-xs text-muted-foreground">{item.blurb}</p>}<p className="mt-auto flex items-center gap-1 pb-3 pt-3 text-sm font-bold text-primary"><Coins className="h-3.5 w-3.5" />{item.price.toLocaleString()} MC</p>
                <Button variant={own ? "outline" : "default"} size="sm" className="w-full whitespace-normal px-2 text-xs" disabled={equipped || !!busyKey || (!!user && !own && (!affordable || inventoryLoading || inventoryError))} onClick={() => own ? equip(item) : void buy(item)}>{busyKey === item.key ? <Loader2 className="h-4 w-4 animate-spin" /> : equipped ? "Equipped" : own ? "Equip" : !user ? "Create account" : affordable ? "Unlock" : "Earn more MC"}</Button>
              </div>
            </article>;
          })}
        </div>}
      </>}
    </main>
    <Dialog open={!!unlocking} onOpenChange={open => { if (!open) setUnlocking(null); }}><DialogContent className="max-w-sm"><DialogTitle>{unlocking?.name} unlocked</DialogTitle><DialogDescription>Permanently added to your locker.</DialogDescription>{unlocking && <><div className="mx-auto flex h-44 w-full items-center justify-center"><ItemPreview item={unlocking} /></div><Button onClick={() => { equip(unlocking); setUnlocking(null); }}><Check />Equip now</Button><Button variant="ghost" onClick={() => setUnlocking(null)}>Keep in locker</Button></>}</DialogContent></Dialog>
  </div>;
}
function ItemPreview({ item }: { item: ShopItem }) {
  const p = getShopPreview(item.key, item.preview);
  if (p.kind === "board") return <div className="w-full max-w-[120px]"><BoardSwatch light={p.light} dark={p.dark} size={6} {...(p.themeKey !== undefined ? { themeKey: p.themeKey } : {})} /></div>;
  if (p.kind === "pieces") return <div className="w-full max-w-[150px]"><PieceSetPreview style={p.style} /></div>;
  return null;
}
