import { NextRequest, NextResponse } from "next/server";
import { getClothTask } from "@/lib/youcam/client";
import { YouCamError, mapYouCamError } from "@/lib/youcam/errors";
import { parseTaskResponse } from "@/lib/youcam/parser";
import { timedOut, timeoutResult } from "@/lib/youcam/polling";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await context.params;
  const startedAt = Number(request.nextUrl.searchParams.get("startedAt"));
  if (!taskId || !Number.isFinite(startedAt)) return NextResponse.json({ error: { code: "malformed_response", message: "A task ID and start time are required." } }, { status: 400 });
  if (timedOut(startedAt)) return NextResponse.json(timeoutResult(taskId, startedAt));
  try {
    const payload = await getClothTask(taskId);
    return NextResponse.json(parseTaskResponse(payload, taskId, startedAt));
  } catch (error) {
    if (error instanceof YouCamError) return NextResponse.json({ taskId, status: "failed", processingMs: Date.now() - startedAt, error: { code: error.code, message: error.message } }, { status: error.status });
    const mapped = mapYouCamError(undefined);
    return NextResponse.json({ taskId, status: "failed", processingMs: Date.now() - startedAt, error: mapped }, { status: 500 });
  }
}
