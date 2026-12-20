/** Reasons a player can pick when reporting someone else's content. */
export const REPORT_REASONS = [
  "Harassment or bullying",
  "Hate speech",
  "Sexual content",
  "Spam or scam",
  "Cheating",
  "Something else",
] as const;

/** Keeps only content whose author the viewer has not blocked. The viewer's own content always stays. */
export function hideBlocked<T>(
  items: readonly T[],
  authorOf: (item: T) => string | null | undefined,
  blocked: ReadonlySet<string>,
  viewerId?: string | null,
): T[] {
  if (blocked.size === 0) return [...items];
  return items.filter((item) => {
    const author = authorOf(item);
    if (!author || author === viewerId) return true;
    return !blocked.has(author);
  });
}
