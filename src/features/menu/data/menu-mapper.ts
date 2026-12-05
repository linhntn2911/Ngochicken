import { z } from 'zod';
import { createFoundationError, type FoundationError } from '../../../core/errors/error-messages';
import { vi } from '../../../core/i18n/vi';
import type {
  CategoryFormInput,
  MenuCategory,
  MenuItem,
  MenuItemFormInput,
  MenuItemVariant,
} from '../domain/menu-entities';

export const categoryFormInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, vi.menu.errors.validationCategoryName)
    .max(50, vi.menu.errors.validationCategoryName),
  sortOrder: z.coerce.number().int().min(1),
});

const variantSchema = z.object({
  label: z.enum(['M', 'L']),
  priceVnd: z.coerce.number().int().positive(vi.menu.errors.validationPrice),
});

export const menuItemFormInputSchema = z.object({
  categoryId: z.string().trim().min(1, vi.menu.errors.validationCategoryRequired),
  name: z
    .string()
    .trim()
    .min(1, vi.menu.errors.validationItemName)
    .max(80, vi.menu.errors.validationItemName),
  description: z.string().trim().max(240).default(''),
  priceVnd: z.coerce.number().int().positive(vi.menu.errors.validationPrice),
  variants: z.array(variantSchema).optional(),
  imageUrl: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(1),
});

export function validateCategoryFormInput(input: CategoryFormInput): CategoryFormInput {
  const parsed = categoryFormInputSchema.safeParse(input);
  if (!parsed.success) {
    throw createFoundationError(
      'MENU_VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? vi.menu.errors.validationCategoryName,
      { retryable: false },
    );
  }
  return parsed.data;
}

export function validateMenuItemFormInput(input: MenuItemFormInput): MenuItemFormInput {
  const parsed = menuItemFormInputSchema.safeParse(input);
  if (!parsed.success) {
    throw createFoundationError(
      'MENU_VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? vi.menu.errors.validationPrice,
      { retryable: false },
    );
  }
  return parsed.data;
}

export function mapFirestoreCategory(
  id: string,
  data: Record<string, unknown> | undefined,
): MenuCategory | null {
  if (!data) return null;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const sortOrder = typeof data.sortOrder === 'number' ? data.sortOrder : Number(data.sortOrder);
  const isActive = data.isActive;

  if (!name || !Number.isInteger(sortOrder) || typeof isActive !== 'boolean') {
    return null;
  }

  return {
    id,
    name,
    sortOrder,
    isActive,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function mapFirestoreMenuItem(
  id: string,
  data: Record<string, unknown> | undefined,
): MenuItem | null {
  if (!data) return null;
  const categoryId = typeof data.categoryId === 'string' ? data.categoryId.trim() : '';
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const priceVnd = typeof data.priceVnd === 'number' ? data.priceVnd : Number(data.priceVnd);
  const sortOrder = typeof data.sortOrder === 'number' ? data.sortOrder : Number(data.sortOrder);
  const isVisible = data.isVisible;
  const isAvailable = data.isAvailable;

  if (
    !categoryId ||
    !name ||
    !Number.isInteger(priceVnd) ||
    priceVnd <= 0 ||
    !Number.isInteger(sortOrder) ||
    typeof isVisible !== 'boolean' ||
    typeof isAvailable !== 'boolean'
  ) {
    return null;
  }

  let variants: MenuItemVariant[] | undefined;
  if (Array.isArray(data.variants) && data.variants.length > 0) {
    const validVariants = data.variants
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const obj = entry as Record<string, unknown>;
        const label = obj.label;
        const vPrice = typeof obj.priceVnd === 'number' ? obj.priceVnd : Number(obj.priceVnd);
        if ((label === 'M' || label === 'L') && Number.isInteger(vPrice) && vPrice > 0) {
          return { label, priceVnd: vPrice } satisfies MenuItemVariant;
        }
        return null;
      })
      .filter((v): v is MenuItemVariant => v !== null);
    if (validVariants.length > 0) {
      variants = validVariants;
    }
  }

  return {
    id,
    categoryId,
    name,
    description,
    priceVnd,
    variants,
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl.trim() : '',
    sortOrder,
    isVisible,
    isAvailable,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function mapMenuError(error: unknown): FoundationError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'userMessage' in error
  ) {
    return error as FoundationError;
  }

  const firebaseCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  if (firebaseCode === 'permission-denied' || firebaseCode === 'storage/unauthorized') {
    return createFoundationError('MENU_ACCESS_DENIED', vi.menu.errors.accessDenied, {
      retryable: false,
    });
  }

  return createFoundationError('MENU_NETWORK_ERROR', vi.menu.errors.networkError, {
    retryable: true,
    cause: error,
  });
}
