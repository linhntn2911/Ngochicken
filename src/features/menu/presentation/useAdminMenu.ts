import { useEffect, useState } from 'react';
import type { FoundationError } from '../../../core/errors/error-messages';
import { defaultMenuRepository } from '../data/firestore-menu-repository';
import { mapMenuError } from '../data/menu-mapper';
import type {
  CategoryFormInput,
  MenuCategory,
  MenuItem,
  MenuItemFormInput,
} from '../domain/menu-entities';
import type { MenuRepository } from '../domain/menu-repository';

export function useAdminMenu(actorUid: string, repository: MenuRepository = defaultMenuRepository) {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FoundationError | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    return repository.subscribeAdminCatalog(
      (catalog) => {
        setCategories(catalog.categories);
        setItems(catalog.items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(mapMenuError(err));
        setLoading(false);
      },
    );
  }, [repository]);

  return {
    categories,
    items,
    loading,
    error,
    createCategory: (input: CategoryFormInput) => repository.createCategory(input, actorUid),
    updateCategory: (id: string, input: CategoryFormInput) =>
      repository.updateCategory(id, input, actorUid),
    toggleCategoryActive: (id: string, isActive: boolean) =>
      repository.toggleCategoryActive(id, isActive, actorUid),
    deleteCategory: (id: string) => repository.deleteCategory(id, actorUid),
    createMenuItem: (input: MenuItemFormInput) => repository.createMenuItem(input, actorUid),
    updateMenuItem: (id: string, input: MenuItemFormInput) =>
      repository.updateMenuItem(id, input, actorUid),
    toggleItemVisibility: (id: string, isVisible: boolean) =>
      repository.toggleItemVisibility(id, isVisible, actorUid),
    toggleItemAvailability: (id: string, isAvailable: boolean) =>
      repository.toggleItemAvailability(id, isAvailable, actorUid),
    deleteMenuItem: (id: string) => repository.deleteMenuItem(id, actorUid),
    uploadItemImage: (id: string, file: File) => repository.uploadItemImage(id, file),
  };
}
