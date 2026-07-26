export const GARMENT_CATEGORIES = ["upper_body", "lower_body", "full_body"] as const;

export type GarmentCategory = (typeof GARMENT_CATEGORIES)[number];
export type TryOnStatus = "processing" | "success" | "failed" | "timeout";

export type TryOnResult = {
  taskId: string;
  status: TryOnStatus;
  generatedImage?: string;
  processingMs: number;
  error?: { code: string; message: string };
};

export type CreateTaskResponse = {
  taskId: string;
  status: "processing";
  startedAt: number;
};
