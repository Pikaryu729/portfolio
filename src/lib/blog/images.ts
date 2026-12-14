// Image upload rules, shared by the editor (early check) and the upload action.
export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

// Vercel Functions accept request bodies up to 4.5 MB.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
