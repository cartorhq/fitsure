import { TryOnResult } from "./types";

export const POLL_INTERVAL_MS = 3000;
export const POLL_TIMEOUT_MS = 60000;

export function timedOut(startedAt: number) {
  return Date.now() - startedAt >= POLL_TIMEOUT_MS;
}

export function timeoutResult(taskId: string, startedAt: number): TryOnResult {
  return { taskId, status: "timeout", processingMs: Date.now() - startedAt, error: { code: "timeout", message: "The virtual try-on did not finish before the timeout." } };
}
