export const MENU_PLACEHOLDER_IMAGE = '/images/menu-placeholder.svg';

export type DrinkSizeLabel = 'M' | 'L';

export interface MenuItemVariant {
  label: DrinkSizeLabel;
  priceVnd: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  priceVnd: number;
  variants?: MenuItemVariant[];
  imageUrl: string;
  sortOrder: number;
  isVisible: boolean;
  isAvailable: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryFormInput {
  name: string;
  sortOrder: number;
}

export interface MenuItemFormInput {
  categoryId: string;
  name: string;
  description: string;
  priceVnd: number;
  variants?: MenuItemVariant[];
  imageUrl?: string;
  sortOrder: number;
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;
}
