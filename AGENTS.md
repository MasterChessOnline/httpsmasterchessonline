# Architecture rules

- Stack is TanStack Start (file routes in src/routes, Tailwind v4 in src/styles.css); every page route is `ssr: false` with a lazy page from src/pages and global chrome sits in `<ClientOnly>`, because pages read browser storage during render. Routing calls go through src/lib/router-compat.
- Backend logic lives in Lovable Cloud edge functions; only functions with no fixed URL, schedule or outside caller move to `src/lib/*.functions.ts` server functions, so scheduled jobs and webhooks never break.
- Navbar keeps account tools in a desktop popover or compact navigation drawer and shares the same top authentication controls at every screen size; this avoids duplicating account behavior and header crowding.
- Prep Scout uses a bounded public read-only edge endpoint for external player records; official and online identities stay separate to avoid false identity matches.
- Preparation statistics and local PGN validation use chess.js and completed games only, with no engine calls; imported files remain on-device for privacy and fair play.- Opening×intent matrix pages: only `listIndexedMatrixPaths()` (top 20 openings × 5 core intents) are indexable and in the sitemap; the rest render with noindex, to avoid thin-content penalties.
- i18n: key pages (home hero, nav auth, endgames hub, Prep Scout) use `t()` from src/i18n with es/pt/de/fr/ru/sr; language comes from ?lang=, saved choice, then browser language, so crawlers and default visitors still get English.
- Master Token (free whole shop after 7 consecutive UTC days with >=1h on play pages) is enforced server-side by claim_free_shop/shop_token_streak; client pings log_play_minute once per minute, capped and rate-limited, so the reward can't be faked from the browser.
- Home routes render IndexFull.tsx; HomeConversionSections preserves current play, collection and account actions inside the original homepage, while HomeRedesign.tsx stays unused to keep presentation separate from gameplay logic.
- Shop only sells registry-backed equippable boards/pieces; original training PGNs and guided courses share shop-learning.ts so downloads and practice use the same legal move sequences.
- MasterCoins transactions and prices are server-authoritative with per-game idempotency and a private ledger; local bot PGNs cannot earn coins until trusted server gameplay verifies their moves.
- Live bot and online layouts use game-layout.css and board-sizing.ts with a centered board track; coordinate labels are positioned outside the square grid so small landscape boards cannot stretch.
