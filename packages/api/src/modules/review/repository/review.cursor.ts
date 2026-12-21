/**
 * Where a page of reviews stopped: the last review's createdAt and id. Reviews
 * are listed newest first, and the id breaks ties between equal timestamps.
 * Sent to the client as opaque base64url text.
 */
export interface ReviewCursor {
  createdAt: Date;
  id: string;
}

export function encodeReviewCursor(cursor: ReviewCursor): string {
  return Buffer.from(
    JSON.stringify({ c: cursor.createdAt.toISOString(), i: cursor.id }),
  ).toString('base64url');
}

/** Null for anything that isn't a cursor this API made: the list starts over. */
export function decodeReviewCursor(
  value: string | null | undefined,
): ReviewCursor | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(value, 'base64url').toString('utf8'),
    );
    if (typeof parsed !== 'object' || parsed === null) return null;
    const { c, i } = parsed as { c?: unknown; i?: unknown };
    if (typeof c !== 'string' || typeof i !== 'string') return null;
    const createdAt = new Date(c);
    if (Number.isNaN(createdAt.getTime())) return null;
    return { createdAt, id: i };
  } catch {
    return null;
  }
}

/** Rounds an average rating to one decimal; null when nothing was rated. */
export function roundAverage(value: number | null): number | null {
  if (value === null || Number.isNaN(value)) return null;
  return Math.round(value * 10) / 10;
}
