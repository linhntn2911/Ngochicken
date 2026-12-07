import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { createFoundationError } from '../../../core/errors/error-messages';
import { getFirebaseClients } from '../../../core/firebase/client';
import { vi } from '../../../core/i18n/vi';
import type {
  CategoryFormInput,
  MenuCategory,
  MenuItem,
  MenuItemFormInput,
} from '../domain/menu-entities';
import type { MenuCatalogSnapshot, MenuRepository } from '../domain/menu-repository';
import { optimizeMenuImage } from './image-optimizer';
import {
  mapFirestoreCategory,
  mapFirestoreMenuItem,
  mapMenuError,
  validateCategoryFormInput,
  validateMenuItemFormInput,
} from './menu-mapper';

type CatalogAuditAction =
  | 'category.create'
  | 'category.update'
  | 'category.toggle'
  | 'category.delete'
  | 'menu_item.create'
  | 'menu_item.update'
  | 'menu_item.toggle_visibility'
  | 'menu_item.toggle_availability'
  | 'menu_item.delete';

function addCatalogAudit(
  batch: ReturnType<typeof writeBatch>,
  actorUid: string,
  action: CatalogAuditAction,
  entityType: 'category' | 'menu_item',
  entityId: string,
  summary: Record<string, unknown>,
) {
  const { firestore } = getFirebaseClients();
  const auditRef = doc(collection(firestore, 'auditEvents'));
  batch.set(auditRef, {
    actorUid,
    actorRole: 'admin',
    action,
    entityType,
    entityId,
    summary,
    createdAt: serverTimestamp(),
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image'));
    reader.readAsDataURL(blob);
  });
}

export class FirestoreMenuRepository implements MenuRepository {
  subscribeAdminCatalog(
    onData: (catalog: MenuCatalogSnapshot) => void,
    onError: (error: unknown) => void,
  ): () => void {
    const { firestore } = getFirebaseClients();
    let categories: MenuCategory[] = [];
    let items: MenuItem[] = [];
    let hasCategories = false;
    let hasItems = false;

    const emitIfReady = () => {
      if (hasCategories && hasItems) {
        onData({ categories, items });
      }
    };

    const unsubCats = onSnapshot(
      query(collection(firestore, 'categories'), orderBy('sortOrder', 'asc')),
      (snap) => {
        categories = snap.docs
          .map((d) => mapFirestoreCategory(d.id, d.data() as Record<string, unknown>))
          .filter((c): c is MenuCategory => c !== null);
        hasCategories = true;
        emitIfReady();
      },
      (err) => onError(mapMenuError(err)),
    );

    const unsubItems = onSnapshot(
      query(collection(firestore, 'menuItems'), orderBy('sortOrder', 'asc')),
      (snap) => {
        items = snap.docs
          .map((d) => mapFirestoreMenuItem(d.id, d.data() as Record<string, unknown>))
          .filter((i): i is MenuItem => i !== null);
        hasItems = true;
        emitIfReady();
      },
      (err) => onError(mapMenuError(err)),
    );

    return () => {
      unsubCats();
      unsubItems();
    };
  }

  subscribePublicCatalog(
    onData: (catalog: MenuCatalogSnapshot) => void,
    onError: (error: unknown) => void,
  ): () => void {
    const { firestore } = getFirebaseClients();
    let categories: MenuCategory[] = [];
    let items: MenuItem[] = [];
    let hasCategories = false;
    let hasItems = false;

    const emitIfReady = () => {
      if (hasCategories && hasItems) {
        const activeCategoryIds = new Set(categories.map((c) => c.id));
        onData({
          categories,
          items: items.filter((item) => activeCategoryIds.has(item.categoryId)),
        });
      }
    };

    const unsubCats = onSnapshot(
      query(
        collection(firestore, 'categories'),
        where('isActive', '==', true),
        orderBy('sortOrder', 'asc'),
      ),
      (snap) => {
        categories = snap.docs
          .map((d) => mapFirestoreCategory(d.id, d.data() as Record<string, unknown>))
          .filter((c): c is MenuCategory => c !== null);
        hasCategories = true;
        emitIfReady();
      },
      (err) => onError(mapMenuError(err)),
    );

    const unsubItems = onSnapshot(
      query(
        collection(firestore, 'menuItems'),
        where('isVisible', '==', true),
        orderBy('sortOrder', 'asc'),
      ),
      (snap) => {
        items = snap.docs
          .map((d) => mapFirestoreMenuItem(d.id, d.data() as Record<string, unknown>))
          .filter((i): i is MenuItem => i !== null);
        hasItems = true;
        emitIfReady();
      },
      (err) => onError(mapMenuError(err)),
    );

    return () => {
      unsubCats();
      unsubItems();
    };
  }

  async createCategory(input: CategoryFormInput, actorUid: string): Promise<MenuCategory> {
    const validated = validateCategoryFormInput(input);
    try {
      const { firestore } = getFirebaseClients();
      const catRef = doc(collection(firestore, 'categories'));
      const batch = writeBatch(firestore);
      batch.set(catRef, {
        name: validated.name,
        sortOrder: validated.sortOrder,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      addCatalogAudit(batch, actorUid, 'category.create', 'category', catRef.id, {
        name: validated.name,
      });
      await batch.commit();
      return {
        id: catRef.id,
        name: validated.name,
        sortOrder: validated.sortOrder,
        isActive: true,
      };
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async updateCategory(
    categoryId: string,
    input: CategoryFormInput,
    actorUid: string,
  ): Promise<void> {
    const validated = validateCategoryFormInput(input);
    try {
      const { firestore } = getFirebaseClients();
      const catRef = doc(firestore, 'categories', categoryId);
      const snap = await getDoc(catRef);
      if (!snap.exists()) {
        throw createFoundationError('MENU_NOT_FOUND', vi.menu.errors.notFound, {
          retryable: false,
        });
      }
      const batch = writeBatch(firestore);
      batch.update(catRef, {
        name: validated.name,
        sortOrder: validated.sortOrder,
        updatedAt: serverTimestamp(),
      });
      addCatalogAudit(batch, actorUid, 'category.update', 'category', categoryId, {
        name: validated.name,
      });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async toggleCategoryActive(
    categoryId: string,
    isActive: boolean,
    actorUid: string,
  ): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const catRef = doc(firestore, 'categories', categoryId);
      const batch = writeBatch(firestore);
      batch.update(catRef, { isActive, updatedAt: serverTimestamp() });
      addCatalogAudit(batch, actorUid, 'category.toggle', 'category', categoryId, { isActive });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async deleteCategory(categoryId: string, actorUid: string): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const linkedItems = await getDocs(
        query(collection(firestore, 'menuItems'), where('categoryId', '==', categoryId), limit(1)),
      );
      if (!linkedItems.empty) {
        throw createFoundationError(
          'MENU_CATEGORY_HAS_ITEMS',
          vi.menu.errors.categoryHasItems,
          { retryable: false },
        );
      }

      const catRef = doc(firestore, 'categories', categoryId);
      const batch = writeBatch(firestore);
      batch.delete(catRef);
      addCatalogAudit(batch, actorUid, 'category.delete', 'category', categoryId, {
        deleted: true,
      });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async createMenuItem(input: MenuItemFormInput, actorUid: string): Promise<MenuItem> {
    const validated = validateMenuItemFormInput(input);
    try {
      const { firestore } = getFirebaseClients();
      const itemRef = doc(collection(firestore, 'menuItems'));
      const batch = writeBatch(firestore);
      const payload: Record<string, unknown> = {
        categoryId: validated.categoryId,
        name: validated.name,
        description: validated.description,
        priceVnd: validated.priceVnd,
        imageUrl: validated.imageUrl ?? '',
        sortOrder: validated.sortOrder,
        isVisible: true,
        isAvailable: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (validated.variants && validated.variants.length > 0) {
        payload.variants = validated.variants;
      }

      batch.set(itemRef, payload);
      addCatalogAudit(batch, actorUid, 'menu_item.create', 'menu_item', itemRef.id, {
        name: validated.name,
        priceVnd: validated.priceVnd,
      });
      await batch.commit();

      return {
        id: itemRef.id,
        categoryId: validated.categoryId,
        name: validated.name,
        description: validated.description,
        priceVnd: validated.priceVnd,
        variants: validated.variants,
        imageUrl: validated.imageUrl ?? '',
        sortOrder: validated.sortOrder,
        isVisible: true,
        isAvailable: true,
      };
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async updateMenuItem(
    itemId: string,
    input: MenuItemFormInput,
    actorUid: string,
  ): Promise<void> {
    const validated = validateMenuItemFormInput(input);
    try {
      const { firestore } = getFirebaseClients();
      const itemRef = doc(firestore, 'menuItems', itemId);
      const snap = await getDoc(itemRef);
      if (!snap.exists()) {
        throw createFoundationError('MENU_NOT_FOUND', vi.menu.errors.notFound, {
          retryable: false,
        });
      }
      const batch = writeBatch(firestore);
      const updatePayload: Record<string, unknown> = {
        categoryId: validated.categoryId,
        name: validated.name,
        description: validated.description,
        priceVnd: validated.priceVnd,
        sortOrder: validated.sortOrder,
        updatedAt: serverTimestamp(),
      };
      if (validated.imageUrl !== undefined) {
        updatePayload.imageUrl = validated.imageUrl;
      }
      if (validated.variants && validated.variants.length > 0) {
        updatePayload.variants = validated.variants;
      } else {
        updatePayload.variants = [];
      }

      batch.update(itemRef, updatePayload);
      addCatalogAudit(batch, actorUid, 'menu_item.update', 'menu_item', itemId, {
        name: validated.name,
        priceVnd: validated.priceVnd,
      });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async toggleItemVisibility(
    itemId: string,
    isVisible: boolean,
    actorUid: string,
  ): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const itemRef = doc(firestore, 'menuItems', itemId);
      const batch = writeBatch(firestore);
      batch.update(itemRef, { isVisible, updatedAt: serverTimestamp() });
      addCatalogAudit(batch, actorUid, 'menu_item.toggle_visibility', 'menu_item', itemId, {
        isVisible,
      });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async toggleItemAvailability(
    itemId: string,
    isAvailable: boolean,
    actorUid: string,
  ): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const itemRef = doc(firestore, 'menuItems', itemId);
      const batch = writeBatch(firestore);
      batch.update(itemRef, { isAvailable, updatedAt: serverTimestamp() });
      addCatalogAudit(batch, actorUid, 'menu_item.toggle_availability', 'menu_item', itemId, {
        isAvailable,
      });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async deleteMenuItem(itemId: string, actorUid: string): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const itemRef = doc(firestore, 'menuItems', itemId);
      const batch = writeBatch(firestore);
      batch.delete(itemRef);
      addCatalogAudit(batch, actorUid, 'menu_item.delete', 'menu_item', itemId, {
        deleted: true,
      });
      await batch.commit();
    } catch (error) {
      throw mapMenuError(error);
    }
  }

  async uploadItemImage(itemId: string, file: File): Promise<string> {
    try {
      const optimized = await optimizeMenuImage(file);
      try {
        const { storage } = getFirebaseClients();
        const fileRef = ref(storage, `menu-items/${itemId}/${Date.now()}.webp`);

        const uploadPromise = (async () => {
          await uploadBytes(fileRef, optimized, {
            contentType: optimized.type || 'image/webp',
          });
          return await getDownloadURL(fileRef);
        })();

        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('STORAGE_TIMEOUT')), 4000);
        });

        return await Promise.race([uploadPromise, timeoutPromise]);
      } catch {
        // Fallback when Firebase Storage is unavailable (e.g. Spark free plan without Storage bucket)
        const dataUrl = await blobToDataUrl(optimized);
        if (dataUrl.length > 450_000) {
          throw createFoundationError(
            'MENU_IMAGE_TOO_LARGE',
            'Ảnh sau khi nén vẫn quá lớn để lưu trực tiếp. Vui lòng chọn ảnh nhỏ hơn.',
            { retryable: false },
          );
        }
        return dataUrl;
      }
    } catch (error) {
      throw mapMenuError(error);
    }
  }
}

export const defaultMenuRepository = new FirestoreMenuRepository();
