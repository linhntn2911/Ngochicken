import { createFoundationError } from '../../../core/errors/error-messages';
import { vi } from '../../../core/i18n/vi';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_INPUT_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION = 800;

export function validateImageFile(file: File): void {
  if (!ALLOWED_IMAGE_TYPES.has(file.type) || file.size <= 0 || file.size > MAX_INPUT_BYTES) {
    throw createFoundationError('MENU_IMAGE_INVALID', vi.menu.errors.imageInvalid, {
      retryable: false,
    });
  }
}

export async function optimizeMenuImage(file: File): Promise<Blob> {
  validateImageFile(file);

  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
  const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return file;
  }

  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((out) => resolve(out), 'image/webp', 0.82);
  });

  return blob ?? file;
}
