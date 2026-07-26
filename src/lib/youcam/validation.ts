import { GARMENT_CATEGORIES, GarmentCategory } from "./types";
import { YouCamError } from "./errors";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const acceptedTypes = new Set(["image/jpeg", "image/png"]);

export function validateImage(file: File, label: "user photo" | "garment image") {
  if (!acceptedTypes.has(file.type)) {
    throw new YouCamError("invalid_image", `The ${label} must be a JPG or PNG image.`, 400);
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    throw new YouCamError("invalid_image", `The ${label} must be between 1 byte and 10 MB.`, 400);
  }
}

export function validateCategory(value: unknown): GarmentCategory {
  if (typeof value !== "string" || !GARMENT_CATEGORIES.includes(value as GarmentCategory)) {
    throw new YouCamError("invalid_garment", "Choose upper body, lower body, or full body for the garment.", 400);
  }
  return value as GarmentCategory;
}
