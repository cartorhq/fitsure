export class YouCamError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status = 502,
  ) {
    super(message);
    this.name = "YouCamError";
  }
}

const messages: Record<string, string> = {
  unauthorized: "YouCam rejected the server credential. Check the local environment configuration.",
  insufficient_balance: "The YouCam account has insufficient API units for this request.",
  invalid_image: "One of the images is invalid. Use a clear JPG or PNG image that meets YouCam's requirements.",
  invalid_garment: "The garment reference is not valid for the selected category.",
  rate_limited: "YouCam is receiving too many requests. Wait a moment before trying again.",
  timeout: "The virtual try-on did not finish before the timeout.",
  server_error: "YouCam could not process the request right now. Try again later.",
  malformed_response: "YouCam returned an unexpected response. No image was generated.",
};

export function mapYouCamError(code: string | undefined, status?: number) {
  const normalized = (code ?? "").toLowerCase();
  if (status === 401 || status === 403) return { code: "unauthorized", message: messages.unauthorized };
  if (status === 429) return { code: "rate_limited", message: messages.rate_limited };
  if (normalized.includes("balance") || normalized.includes("quota")) return { code: "insufficient_balance", message: messages.insufficient_balance };
  if (normalized.includes("invalid_ref") || normalized.includes("apply_region")) return { code: "invalid_garment", message: messages.invalid_garment };
  if (normalized.includes("invalid_src") || normalized.includes("pose") || normalized.includes("image") || normalized.includes("filesize")) return { code: "invalid_image", message: messages.invalid_image };
  if (normalized.includes("timeout")) return { code: "timeout", message: messages.timeout };
  if (normalized.includes("parameter") || normalized.includes("malformed")) return { code: "malformed_response", message: messages.malformed_response };
  return { code: "server_error", message: messages.server_error };
}
