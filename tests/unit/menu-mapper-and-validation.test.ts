import { describe, expect, it } from 'vitest';
import {
  mapFirestoreCategory,
  mapFirestoreMenuItem,
  validateCategoryFormInput,
  validateMenuItemFormInput,
} from '../../src/features/menu/data/menu-mapper';

describe('menu mapper and validation', () => {
  it('validates positive VND price, M/L drink variants, and rejects <= 0 prices', () => {
    const valid = validateMenuItemFormInput({
      categoryId: 'cat-tra',
      name: ' Trà chanh ',
      description: '',
      priceVnd: 10000,
      variants: [
        { label: 'M', priceVnd: 10000 },
        { label: 'L', priceVnd: 15000 },
      ],
      sortOrder: 1,
    });
    expect(valid.name).toBe('Trà chanh');
    expect(valid.variants).toHaveLength(2);

    expect(() =>
      validateMenuItemFormInput({
        categoryId: 'cat-ga-ran',
        name: 'Gà viên',
        description: '',
        priceVnd: 0,
        sortOrder: 1,
      }),
    ).toThrow();

    expect(() => validateCategoryFormInput({ name: '  ', sortOrder: 1 })).toThrow();
  });

  it('maps Firestore category and menu item documents', () => {
    const cat = mapFirestoreCategory('cat-ga-ran', {
      name: 'Gà rán',
      sortOrder: 1,
      isActive: true,
    });
    expect(cat?.name).toBe('Gà rán');

    const item = mapFirestoreMenuItem('tra-chanh', {
      categoryId: 'cat-tra',
      name: 'Trà chanh',
      priceVnd: 10000,
      variants: [
        { label: 'M', priceVnd: 10000 },
        { label: 'L', priceVnd: 15000 },
      ],
      sortOrder: 1,
      isVisible: true,
      isAvailable: true,
    });
    expect(item?.variants?.[1]?.priceVnd).toBe(15000);
  });
});
