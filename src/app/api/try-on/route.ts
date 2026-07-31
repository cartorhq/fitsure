import { NextRequest, NextResponse } from "next/server";
import { createClothTask, uploadImage } from "@/lib/youcam/client";
import { YouCamError, mapYouCamError } from "@/lib/youcam/errors";
import { validateCategory, validateImage } from "@/lib/youcam/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const sourceImage = form.get("sourceImage");
    const garmentImage = form.get("garmentImage");
    if (!isUploadedFile(sourceImage) || !isUploadedFile(garmentImage)) {
      throw new YouCamError("invalid_image", "Add both a user photo and a garment image.", 400);
    }
    validateImage(sourceImage, "user photo");
    validateImage(garmentImage, "garment image");
    const garmentCategory = validateCategory(form.get("garmentCategory"));

    // Sequential by design: this protects the limited unit balance and makes failures traceable.
    const sourceFileId = await uploadImage(sourceImage);
    const garmentFileId = await uploadImage(garmentImage);
    const taskId = await createClothTask(sourceFileId, garmentFileId, garmentCategory);
    return NextResponse.json({ taskId, status: "processing", startedAt: Date.now() }, { status: 202 });
  } catch (error) {
    return errorResponse(error);
  }
}

// A structural guard works in Vercel's Node runtime without assuming a global File constructor.
function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return Boolean(value && typeof value === "object" && "arrayBuffer" in value && typeof value.arrayBuffer === "function" && "type" in value);
}

function errorResponse(error: unknown) {
  if (error instanceof YouCamError) return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  const mapped = mapYouCamError(undefined);
  console.error("[FitSure] try-on request failed", { code: mapped.code });
  return NextResponse.json({ error: mapped }, { status: 500 });
}
