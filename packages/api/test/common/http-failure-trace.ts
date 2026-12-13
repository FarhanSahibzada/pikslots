import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { NextFunction, Request, Response } from 'express';

/** One JSON line per 4xx/5xx response the app produced during the e2e run. */
export const HTTP_FAILURE_TRACE_PATH = join(
  __dirname,
  '../../test-report/e2e/http-failures.log',
);

const MAX_BODY_LENGTH = 2000;

/**
 * Records every error response the app sends, with the test that was running.
 *
 * supertest's `.expect(201)` only reports the status it got, which isn't
 * enough to tell why an intermittent failure happened. Looking the failing
 * test up in this file shows the response body the app actually sent — or,
 * if there is no entry at all, that the app never produced that response.
 */
export function httpFailureTrace(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const chunks: Buffer[] = [];
  const originalWrite = res.write.bind(res) as (...args: unknown[]) => boolean;
  const originalEnd = res.end.bind(res) as (...args: unknown[]) => Response;

  const collect = (chunk: unknown): void => {
    if (typeof chunk === 'string') chunks.push(Buffer.from(chunk));
    else if (Buffer.isBuffer(chunk)) chunks.push(chunk);
  };

  res.write = ((chunk: unknown, ...rest: unknown[]) => {
    collect(chunk);
    return originalWrite(chunk, ...rest);
  }) as Response['write'];

  res.end = ((chunk: unknown, ...rest: unknown[]) => {
    collect(chunk);
    return originalEnd(chunk, ...rest);
  }) as Response['end'];

  res.on('finish', () => {
    if (res.statusCode < 400) return;

    try {
      mkdirSync(dirname(HTTP_FAILURE_TRACE_PATH), { recursive: true });
      appendFileSync(
        HTTP_FAILURE_TRACE_PATH,
        JSON.stringify({
          at: new Date().toISOString(),
          test: expect.getState().currentTestName ?? null,
          method: req.method,
          url: req.originalUrl,
          status: res.statusCode,
          body: Buffer.concat(chunks)
            .toString('utf8')
            .slice(0, MAX_BODY_LENGTH),
        }) + '\n',
      );
    } catch {
      // Diagnostics must never fail a test.
    }
  });

  next();
}
