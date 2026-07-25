import { mapYouCamError } from "./errors";
import { TryOnResult } from "./types";

export function parseTaskResponse(payload: unknown, taskId: string, startedAt: number): TryOnResult {
  const root = asRecord(payload);
  const data = asRecord(root.data);
  const taskStatus = typeof data.task_status === "string" ? data.task_status.toLowerCase() : "";
  const processingMs = Math.max(0, Date.now() - startedAt);
  const result = asRecord(data.results);
  const url = typeof result.url === "string" ? result.url : undefined;

  if (taskStatus === "success" && url) return { taskId, status: "success", generatedImage: url, processingMs };
  if (["processing", "pending", "queued", "running"].includes(taskStatus)) return { taskId, status: "processing", processingMs };

  const rawError = typeof data.error === "string" ? data.error : typeof root.error === "string" ? root.error : undefined;
  const mapped = mapYouCamError(rawError, typeof root.status === "number" ? root.status : undefined);
  return { taskId, status: "failed", processingMs, error: mapped };
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
