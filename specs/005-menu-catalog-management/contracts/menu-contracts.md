# Menu Catalog Contracts

## Repository Interface (`MenuRepository`)

```ts
export interface MenuRepository {
  subscribeAdminCatalog(
    onData: (catalog: { categories: MenuCategory[]; items: MenuItem[] }) => void,
    onError: (error: FoundationError) => void,
  ): () => void;
  subscribePublicCatalog(
    onData: (catalog: { categories: MenuCategory[]; items: MenuItem[] }) => void,
    onError: (error: FoundationError) => void,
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
```

## Error Codes

- `MENU_VALIDATION_ERROR`: Invalid category/item name, missing category, or non-positive price.
- `MENU_CATEGORY_HAS_ITEMS`: Attempted to delete a category that still contains items.
- `MENU_IMAGE_INVALID`: Unsupported file type or file size exceeds limit.
- `MENU_NOT_FOUND`: Category or item not found.
- `MENU_ACCESS_DENIED`: Non-admin attempted catalog write.
- `MENU_NETWORK_ERROR`: Firestore or Storage request failed.

## Security Rules Invariants

- `categories/{categoryId}`: `read` if `isActiveAdmin() || resource.data.isActive == true`; `write` if `isActiveAdmin()`.
- `menuItems/{itemId}`: `read` if `isActiveAdmin() || resource.data.isVisible == true`; `write` if `isActiveAdmin()`.
- `storage.rules` (`menu-items/{itemId}/{fileName}`): `read` public; `write` if `isActiveAdmin()` and `request.resource.size < 2 * 1024 * 1024` and `request.resource.contentType.matches('image/.*')`.
