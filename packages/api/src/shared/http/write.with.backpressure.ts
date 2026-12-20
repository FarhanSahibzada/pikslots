import { once } from 'node:events';
import type { Writable } from 'node:stream';

/**
 * Writes a chunk and, when the socket buffer is full, waits for it to drain.
 * Resolves false when the client has gone away, so the caller stops writing.
 */
export async function writeWithBackpressure(
  stream: Writable,
  chunk: string,
): Promise<boolean> {
  if (stream.destroyed) return false;
  if (stream.write(chunk)) return true;

  const abort = new AbortController();
  try {
    await Promise.race([
      once(stream, 'drain', { signal: abort.signal }),
      once(stream, 'close', { signal: abort.signal }),
    ]);
  } finally {
    abort.abort();
  }
  return !stream.destroyed;
}
