/** One UTC day of play time, as stored for the Master Token. */
export type TokenDay = { day: string; seconds: number };

const HOUR = 3600;

function previousDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Consecutive UTC days with at least one hour of play, ending today or, while today is not complete yet,
 * yesterday. Capped at 7. Mirrors the database's shop_token_streak, which decides the reward itself.
 */
export function tokenStreak(days: readonly TokenDay[], todayUtc: string): number {
  const done = new Set(days.filter((entry) => entry.seconds >= HOUR).map((entry) => entry.day));
  let day = done.has(todayUtc) ? todayUtc : previousDay(todayUtc);
  let streak = 0;
  while (done.has(day) && streak < 7) {
    streak += 1;
    day = previousDay(day);
  }
  return streak;
}
