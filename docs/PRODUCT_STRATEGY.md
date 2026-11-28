# MasterChess.live — Audit & Product Strategy (2026-11-28)

## Measured state (29 Oct – 28 Nov 2026)
- 2,704 visits, 1.46 pages/visit, avg 9 s. 1,230 visits from China, 465 US, 35 Serbia. 2,421 desktop vs 278 mobile.
- Sources: 2,242 direct (no referrer), Bing 293, DuckDuckGo 78, Google 10, Instagram/Facebook 11.
- Search visitors are the best visitors: 21% bounce, 2.67 pages, ~4.8 min. Direct: 82% bounce.
- Google Search Console: homepage indexed; 9 clicks / 268 impressions in 28 days, avg position 49. Only query with clicks: "master chess".
- Top pages from search: /analysis (162), /tools/checkmate-finder (83), /, /play, /play-guest.
- Accounts: 143 total, 15 new in 30 days. Online games: 1 in 30 days (62 ever). Logged bot games: 23 in 30 days.

## Biggest bottleneck
Not features. Order: (1) activation — people who arrive don't play/sign up, and (2) traffic quality — almost no Google, almost no intent traffic.
Online play cannot be the pitch yet (1 game/month). The product must be valuable solo: tools, bots, endgames, Prep Scout.
Proof: search visitors to tools (/analysis, /checkmate-finder) stay ~5 min. Lean into tools-with-intent.

## Top 20 problems / opportunities (priority: P1 highest)
| # | Finding | Why it matters | Fix | Effort | P |
|---|---|---|---|---|---|
| 1 | Homepage for members has ~15 sections; guest hero has 5 competing buttons | Choice paralysis, 9 s avg visit | Guest hero: one main button + one secondary; trim member home to ~5 blocks | M | P1 |
| 2 | Tournament "Sign in" goes to /auth, which doesn't exist (TournamentRegister.tsx:142) | Lost signups at highest-intent moment | Point to /login?redirect=… | S | P1 |
| 3 | Lobby signup sends ?from=lobby but signup reads ?redirect | New user loses the game they wanted | Unify on redirect | S | P1 |
| 4 | Bot rating, rating history and game history saved as separate unchecked writes (rating-system.ts:130-168) | Silent lost history / wrong charts | Check errors; move into one server function | M | P1 |
| 5 | Homepage "Quick Match" opens online page but doesn't start searching (no auto=1) | Extra click, with almost nobody online | Add auto=1 and a bot fallback after ~30 s | S | P1 |
| 6 | Matchmaking eligibility check fails open on error (use-online-game.ts:459) | Rule bypass on errors | Treat error as blocked | S | P1 |
| 7 | Tournament registration can show "Registered ✓" on failure (TournamentRegister.tsx:187-214) | Fake success | Check invocation error | S | P1 |
| 8 | index.html says "No puzzles" while site has Puzzles | Wrong Google snippet | Rewrite meta description | S | P1 |
| 9 | 1,440 templated opening-intent pages + 22 sitemaps, overlapping | Thin-content risk drags whole domain in Google | Keep the ~100 best, noindex/remove rest, merge sitemaps | M | P1 |
| 10 | Google sends 10 visits/month; Bing 293 | Main growth channel unused | Build real pages around tools that already retain (analysis board, checkmate finder, endgames, Prep Scout) | M | P1 |
| 11 | Lobby errors look like "empty lobby"/"someone took it" (Lobby.tsx:51-145) | Users think site is dead | Show real error state | S | P2 |
| 12 | Guest "save result by email" saves only text in contact_messages | Promise not kept | Either save PGN to account after signup or rename | S | P2 |
| 13 | Profile vs history show different scopes; query errors become empty lists | Confusing, hides bugs | Shared data hook with error state | M | P2 |
| 14 | Two tournament registration paths (lobby join vs form) | Inconsistent data | Pick one | M | P2 |
| 15 | 251 routes, 28 navbar items; orphaned pages (Index, IndexFast, DailyMate, Learn, Lessons) | Maintenance cost, slower builds | Delete dead pages; navbar ≤ 4 groups | M | P2 |
| 16 | Homepage loaded eagerly with heavy animation, no reduced-motion | Slow first load on phones | Lazy-load below fold, respect reduced motion | M | P2 |
| 17 | Mobile center "Play" goes to bots, labelled ambiguously | Expectation mismatch | Label "Play vs bot" or route to smart play | S | P3 |
| 18 | Duplicate time helpers: Feed shows Serbian "sada", rest English | Inconsistent, site is English-only | One shared helper | S | P3 |
| 19 | Huge files: Analysis 1.7k, Play 1.5k, PlayOnline 1.5k lines | Risky edits | Split when touched | L | P3 |
| 20 | Security scan data from April; open warnings (public read on feed_comments, follows, challenge_links; older "self-award achievement" & realtime channel errors) | Unknown current risk | Run a fresh deep scan from the Security tab | S | P1 |

## Positioning (distinctive, not a copy)
"The chess site where you prepare and practice — alone, honestly, for free."
Pillars: Prep Scout (opponent prep), verified endgame drills, honest no-engine human play, real open numbers.
Rival system + Chess Career should be built on top of these only after activation is fixed.

## Growth plan (in order)
1. Fix leaks (items 2–8) — 1 session.
2. Simplify homepage to one path: "Play a bot now / Prep for your opponent".
3. SEO: prune thin pages, invest in 5–10 deep tool pages; target "chess opponent preparation", "endgame trainer", "analysis board".
4. Distribution (owner): one face-to-camera reel per day, 10 club/coach messages per week, one Reddit post per week, Saturday 20:00 tournament.
5. Retention: daily endgame streak + email/push reminder.
Metric to watch weekly: new accounts/week (now ~3.5), goal 20.

## Rules
- No new features until items 1–9 are done.
- Never fake numbers; never name competitors in UI.
