import type {
  CategoryFormInput,
  MenuCategory,
  MenuItem,
  MenuItemFormInput,
} from './menu-entities';

export interface MenuCatalogSnapshot {
  categories: MenuCategory[];
  items: MenuItem[];
}

export interface MenuRepository {
  subscribeAdminCatalog(
    onData: (catalog: MenuCatalogSnapshot) => void,
    onError: (error: unknown) => void,
  ): () => void;
  subscribePublicCatalog(
    onData: (catalog: MenuCatalogSnapshot) => void,
    onError: (error: unknown) => void,
  ): () => void;
  createCategory(input: CategoryFormInput, actorUid: string): Promise<MenuCategory>;
  updateCategory(categoryId: string, input: CategoryFormInput, actorUid: string): Promise<void>;
  toggleCategoryActive(categoryId: string, isActive: boolean, actorUid: string): Promise<void>;
  deleteCategory(categoryId: string, actorUid: string): Promise<void>;
  createMenuItem(input: MenuItemFormInput, actorUid: string): Promise<MenuItem>;
  updateMenuItem(itemId: string, input: MenuItemFormInput, actorUid: string): Promise<void>;
  toggleItemVisibility(itemId: string, isVisible: boolean, actorUid: string): Promise<void>;
  toggleItemAvailability(itemId: string, isAvailable: boolean, actorUid: string): Promise<void>;
  deleteMenuItem(itemId: string, actorUid: string): Promise<void>;
  uploadItemImage(itemId: string, file: File): Promise<string>;
}
