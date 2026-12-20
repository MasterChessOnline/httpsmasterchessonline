import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

export type FinishedGame = {
  id: string;
  botId: string;
  botName: string;
  botRating: number;
  result: "win" | "loss" | "draw";
  score: string;
  reason: string;
  moves: number;
  pgn: string;
  endedAt: string;
};

export type CurrentGame = { botId: string; pgn: string };

const GAMES_KEY = "masterchess.games.v1";
const CURRENT_KEY = "masterchess.current.v1";

let games: FinishedGame[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function save() {
  AsyncStorage.setItem(GAMES_KEY, JSON.stringify(games)).catch(() => {});
}

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(GAMES_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) games = parsed as FinishedGame[];
    }
  } catch {
    // An unreadable history starts empty; new games are still saved.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void load();
  return () => {
    listeners.delete(listener);
  };
}

/** Finished games kept on this phone, newest first. */
export function useGames(): FinishedGame[] {
  return useSyncExternalStore(
    subscribe,
    () => games,
    () => games,
  );
}

export function addGame(game: Omit<FinishedGame, "id" | "endedAt">): FinishedGame {
  const record: FinishedGame = {
    ...game,
    id: `${Date.now()}-${Math.round(Math.random() * 1e6)}`,
    endedAt: new Date().toISOString(),
  };
  games = [record, ...games].slice(0, 200);
  save();
  emit();
  return record;
}

export function removeGame(id: string) {
  games = games.filter((game) => game.id !== id);
  save();
  emit();
}

export async function readCurrentGame(): Promise<CurrentGame | null> {
  try {
    const raw = await AsyncStorage.getItem(CURRENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CurrentGame>;
    if (typeof parsed.botId === "string" && typeof parsed.pgn === "string") return { botId: parsed.botId, pgn: parsed.pgn };
  } catch {
    // Fall through to a fresh game.
  }
  return null;
}

export function writeCurrentGame(game: CurrentGame) {
  AsyncStorage.setItem(CURRENT_KEY, JSON.stringify(game)).catch(() => {});
}
