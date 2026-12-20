import type { BotLevel } from "./engine";

export type Bot = { id: string; name: string; rating: number; level: BotLevel };

// The same opponents as on masterchess.live, weakest first. Ids match the site's bot ids.
export const BOTS: readonly Bot[] = [
  { id: "rookie-rosa", name: "Rookie Rosa", rating: 500, level: { depth: 1, slip: 0.4 } },
  { id: "pawn-pablo", name: "Pawn Pablo", rating: 800, level: { depth: 1, slip: 0.12 } },
  { id: "tactic-tanvi", name: "Tactic Tanvi", rating: 1150, level: { depth: 2, slip: 0.1 } },
  { id: "calm-camille", name: "Calm Camille", rating: 1400, level: { depth: 2, slip: 0 } },
];

const FALLBACK: Bot = { id: "pawn-pablo", name: "Pawn Pablo", rating: 800, level: { depth: 1, slip: 0.12 } };

export function botById(id: string | undefined): Bot {
  return BOTS.find((bot) => bot.id === id) ?? FALLBACK;
}
