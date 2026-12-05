import { useEffect, useState } from 'react';
import type { FoundationError } from '../../../core/errors/error-messages';
import { defaultMenuRepository } from '../data/firestore-menu-repository';
import { mapMenuError } from '../data/menu-mapper';
import type { MenuCategory, MenuItem } from '../domain/menu-entities';
import type { MenuRepository } from '../domain/menu-repository';

export function usePublicMenu(repository: MenuRepository = defaultMenuRepository) {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FoundationError | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    return repository.subscribePublicCatalog(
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

  return { categories, items, loading, error };
}
