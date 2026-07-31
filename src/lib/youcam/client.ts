import { mapYouCamError, YouCamError } from "./errors";
import { asRecord } from "./parser";
import { GarmentCategory } from "./types";

const API_BASE = "https://yce-api-01.makeupar.com";
const FILE_ENDPOINT = "/s2s/v2.0/file/cloth-v3";
const TASK_ENDPOINT = "/s2s/v2.0/task/cloth-v3";

function apiKey() {
  const key = process.env.YOUCAM_API_KEY;
  if (!key) throw new YouCamError("unauthorized", "Virtual try-on is not configured on this server.", 500);
  return key;
}

function developmentLog(event: string, details: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "production") console.info(`[YouCam] ${event}`, details);
}

async function youCamJson(path: string, init: RequestInit) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${apiKey()}`, "content-type": "application/json", ...init.headers },
    cache: "no-store",
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || asRecord(body).status && asRecord(body).status !== 200) {
    const record = asRecord(body);
    const error = mapYouCamError(typeof record.error === "string" ? record.error : undefined, response.status);
    developmentLog("api_error", { path, status: response.status, code: error.code });
    throw new YouCamError(error.code, error.message, response.status || 502);
  }
  return body;
}

export async function uploadImage(file: File): Promise<string> {
  const contentType = file.type === "image/jpeg" ? "image/jpg" : "image/png";
  developmentLog("file_upload_requested", { type: contentType });
  const metadata = await youCamJson(FILE_ENDPOINT, {
    method: "POST",
    body: JSON.stringify({ files: [{ content_type: contentType, file_name: file.name, file_size: file.size }] }),
  });
  const data = asRecord(asRecord(metadata).data);
  const files = Array.isArray(data.files) ? data.files : [];
  const first = asRecord(files[0]);
  const requests = Array.isArray(first.requests) ? first.requests : [];
  const request = asRecord(requests[0]);
  const fileId = typeof first.file_id === "string" ? first.file_id : undefined;
  const uploadUrl = typeof request.url === "string" ? request.url : undefined;
  const headers = asRecord(request.headers);
  if (!fileId || !uploadUrl) throw new YouCamError("malformed_response", "YouCam did not return a usable file upload instruction.");

  const uploadHeaders = Object.fromEntries(Object.entries(headers).filter(([, value]) => typeof value === "string")) as Record<string, string>;
  const upload = await fetch(uploadUrl, { method: "PUT", headers: uploadHeaders, body: await file.arrayBuffer() });
  if (!upload.ok) throw new YouCamError("server_error", "YouCam image upload failed.", upload.status);
  developmentLog("file_uploaded", { bytes: file.size, type: contentType });
  return fileId;
}

export async function createClothTask(sourceFileId: string, garmentFileId: string, garmentCategory: GarmentCategory): Promise<string> {
  const payload = await youCamJson(TASK_ENDPOINT, {
    method: "POST",
    body: JSON.stringify({ src_file_id: sourceFileId, ref_file_id: garmentFileId, garment_category: garmentCategory }),
  });
  const taskId = asRecord(asRecord(payload).data).task_id;
  if (typeof taskId !== "string") throw new YouCamError("malformed_response", "YouCam did not return a task ID.");
  developmentLog("task_created", { garmentCategory });
  return taskId;
}

export async function getClothTask(taskId: string) {
  developmentLog("task_polled", {});
  return youCamJson(`${TASK_ENDPOINT}/${encodeURIComponent(taskId)}`, { method: "GET" });
}
