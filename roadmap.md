- [x] Clearly list free cosmetic shop and original ChessBase-compatible PGN courses on homepage and shop; add all-course PGN download without removing existing free access.
- [x] Replace homepage Prep Scout CTA with shop; add free original courses and downloadable PGN packs.
- [x] Enable shop-owned boards/pieces to equip and persist; hide unsupported purchasable cosmetics.
- [x] Harden game reward transactions, add coin history and verify concrete reward rules; checked forged price and duplicate claim rejection.
- [x] Improve board fit and test local gameplay at desktop/mobile/landscape sizes; verified tap, drag event handling, illegal moves, mate, resignation and focus mode.
- [ ] Enable rewards for bot gameplay: blocked until bot moves and completion are verified by a trusted server session; local PGN uploads remain non-rewardable.
- [ ] Verify online reward payouts after real wins/draws/losses and two-player draw/premove/clock flows: needs two available authenticated players and completed eligible games; no fake games created.

- [x] Implement uploaded homepage brief with existing play, signup and shop flows; verify mobile and desktop.
- [x] Restore original homepage appearance while retaining current play, shop event, collection and account actions.

- [ ] Build Prep Scout with public player search, identity selection, opening statistics, game replay and PGN import/export.
- [ ] Replace lesson/course navigation with Prep Scout and add a New entry on Home.
- [ ] Add useful preparation links and search metadata; verify real searches and mobile layout.
- [ ] Check current growth numbers and report verified limitations.

## Audit 2026-11-28 (see docs/PRODUCT_STRATEGY.md)
- [x] Fix leaks: /auth link, lobby redirect, quick-match auto, fail-open queue, fake tournament success, meta "No puzzles"
- [x] Safe saving of bot ratings/history
- [x] Simplify homepage
- [x] Prune thin SEO pages: keep ~100 best opening pages indexable, noindex the rest (user approved)
- [x] Translate key pages to es, pt, de, fr, ru with auto-detect + switcher

## Phone app (expo/)
- [x] First version: play the site's bots on the board, take back, resign, result, finished games kept on the phone.
- [x] Sign in with the MasterChess account (email and password); rating, MasterCoins and Master Token progress in the Account tab. Signed-in view not checked with a real account; accounts made with Google cannot sign in in the app yet.
- [x] Home tab opens the whole site inside the app, same as on a laptop. A native redesign of Home was built and rejected by the user on 2026-12-20; restored. Checked in Quick view only.
- [ ] User wants the app to carry everything the site has (answer 2026-12-20), in this order: online games, shop and Master Token, puzzles and endgames, analysis and Prep Scout; plus a home screen and navigation that match the site.
- [ ] Create account and delete account inside the app (the site has no account deletion yet; Apple requires it once sign-up is in the app).
- [ ] Site: when online matchmaking finds nobody, user asked for a bot shown as "Guest". Not built as asked: it conflicts with the project's no-ghost-players rule; waiting on the user's choice of an honest fallback.
- [ ] Store release: needs the user's paid Apple and Google developer accounts; App Store review also expects Sign in with Apple beside Google sign-in.
- [x] Phone app: its own bottom bar (Home, Bots, Games, Account) removed at the user's request 2026-12-20; the app is the site only. Native Bots, Games and Account screens are kept as routes but nothing links to them.
- [x] Store listing (expo/store.config.json), 4 App Store screenshots and Google Play graphics made 2026-12-20; iOS and Android captures taken on the simulator and emulator.
