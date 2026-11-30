/**
 * UNIFIED BOARD SIZING — single source of truth for chessboard dimensions
 * used across every chess surface (Play vs Bot, Online, Analysis,
 * Game Review, Puzzles, Opening Explorer, etc.).
 *
 * Goal: a user should NEVER notice a size difference when switching between
 * playing a bot, playing online, or reviewing a game.
 *
 * The class clamps board width to:
 *   - viewport width minus small padding (mobile-first)
 *   - viewport height minus space for clock/header (so the board never gets
 *     hidden under the navbar or below the fold)
 *   - a generous desktop cap that grows with viewport on lg/xl/2xl screens
 */
export const BOARD_CONTAINER_CLASS =
  "w-full min-w-0 mx-auto max-w-[min(calc(100vw-1rem),max(160px,calc(100svh-12rem)),760px)]";



/** Tighter variant for streamer / focus-mode (no surrounding chrome). */
export const BOARD_CONTAINER_FOCUS_CLASS =
  "w-full mx-auto max-w-[min(94vw,calc(100svh-8rem),720px)] lg:max-w-[min(calc(100svh-4rem),85vw,1500px)]";
