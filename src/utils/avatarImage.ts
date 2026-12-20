const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export const MAX_AVATAR_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const TARGET_SQUARE_SIZE = 128;

export type AvatarImageResult =
  | { ok: true; dataUrl: string }
  | { ok: false; error: string };

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Please upload a PNG, JPEG, WebP, or GIF image.';
  }
  if (file.size > MAX_AVATAR_FILE_BYTES) {
    return 'Image must be 5 MB or smaller.';
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

function cropImageToSquare(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve(dataUrl);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_SQUARE_SIZE;
    canvas.height = TARGET_SQUARE_SIZE;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }

    if (!ctx) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width || TARGET_SQUARE_SIZE, img.height || TARGET_SQUARE_SIZE);
      const sx = Math.max(0, Math.floor((img.width - side) / 2));
      const sy = Math.max(0, Math.floor((img.height - side) / 2));
      ctx!.imageSmoothingEnabled = true;
      ctx!.drawImage(img, sx, sy, side, side, 0, 0, TARGET_SQUARE_SIZE, TARGET_SQUARE_SIZE);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function processAvatarUpload(file: File): Promise<AvatarImageResult> {
  const validationError = validateAvatarFile(file);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  try {
    const rawDataUrl = await readFileAsDataUrl(file);
    const cropped = await cropImageToSquare(rawDataUrl);
    return { ok: true, dataUrl: cropped };
  } catch {
    return { ok: false, error: 'Failed to process image. Please try another file.' };
  }
}
