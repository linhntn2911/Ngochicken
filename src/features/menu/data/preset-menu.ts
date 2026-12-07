import type { DrinkSizeLabel } from '../domain/menu-entities';

export interface PresetMenuItem {
  name: string;
  priceVnd: number;
  variants?: { label: DrinkSizeLabel; priceVnd: number }[];
}

export interface PresetMenuCategory {
  name: string;
  sortOrder: number;
  items: PresetMenuItem[];
}

const ml = (m: number, l: number): { label: DrinkSizeLabel; priceVnd: number }[] => [
  { label: 'M', priceVnd: m },
  { label: 'L', priceVnd: l },
];

export const NGOCHICKEN_PRESET_MENU: PresetMenuCategory[] = [
  {
    name: 'Sữa chua',
    sortOrder: 2,
    items: [
      { name: 'Sữa chua đánh đá', priceVnd: 20000, variants: ml(20000, 25000) },
      { name: 'Sữa chua lắc dâu', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa chua lắc xoài', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa chua lắc việt quất', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa chua lắc chanh dây', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa chua lắc kiwi', priceVnd: 25000, variants: ml(25000, 30000) },
    ],
  },
  {
    name: 'Sữa tươi',
    sortOrder: 3,
    items: [
      { name: 'Sữa tươi latte kem dâu', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa tươi latte kem xoài', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa tươi latte việt quất', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sữa tươi trân châu đường đen', priceVnd: 25000, variants: ml(25000, 30000) },
    ],
  },
  {
    name: 'Latte',
    sortOrder: 4,
    items: [
      { name: 'Matcha Latte', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Matcha Latte kem muối', priceVnd: 30000, variants: ml(30000, 35000) },
      { name: 'Latte khoai môn', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Matcha cookie', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Matcha kem trứng dừa nướng', priceVnd: 30000, variants: ml(30000, 35000) },
    ],
  },
  {
    name: 'Nước ngọt',
    sortOrder: 5,
    items: [
      { name: 'Coca', priceVnd: 12000 },
      { name: 'Pepsi', priceVnd: 12000 },
      { name: '7UP', priceVnd: 12000 },
    ],
  },
  {
    name: 'Nước ép + Sinh tố',
    sortOrder: 6,
    items: [
      { name: 'Nước ép dưa hấu', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Nước ép cam', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Nước ép dứa', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Nước ép ổi', priceVnd: 25000, variants: ml(25000, 30000) },
      { name: 'Sinh tố bơ', priceVnd: 25000, variants: ml(25000, 30000) },
    ],
  },
  {
    name: 'Gà rán',
    sortOrder: 7,
    items: [
      { name: 'Gà viên truyền thống', priceVnd: 30000 },
      { name: 'Gà sốt kem hành', priceVnd: 35000 },
      { name: 'Gà sốt phô mai cay', priceVnd: 35000 },
      { name: 'Gà sốt cay ngọt Hàn Quốc', priceVnd: 35000 },
      { name: 'Gà sốt mù tạt mật ong', priceVnd: 35000 },
      { name: 'Gà viên mix vị', priceVnd: 35000 },
      { name: 'Cánh gà nướng', priceVnd: 30000 },
    ],
  },
  {
    name: 'Cơm',
    sortOrder: 8,
    items: [
      { name: 'Cơm gà chiên mắm tỏi', priceVnd: 40000 },
      { name: 'Cơm rang gà chiên mắm tỏi', priceVnd: 50000 },
      { name: 'Cơm rang dưa bò', priceVnd: 35000 },
      { name: 'Cơm rang gà rán', priceVnd: 50000 },
      { name: 'Cơm rang gà sốt cay ngọt', priceVnd: 55000 },
      { name: 'Cơm rang trứng - xúc xích', priceVnd: 25000 },
    ],
  },
  {
    name: 'Mỳ',
    sortOrder: 9,
    items: [
      { name: 'Mỳ ý bò bằm', priceVnd: 35000 },
      { name: 'Mỳ cay rau nấm', priceVnd: 25000 },
      { name: 'Mỳ cay xúc xích', priceVnd: 30000 },
      { name: 'Mỳ cay bò', priceVnd: 35000 },
      { name: 'Mỳ cay hải sản', priceVnd: 45000 },
      { name: 'Mỳ cay thập cẩm', priceVnd: 50000 },
    ],
  },
  {
    name: 'Đồ ăn vặt',
    sortOrder: 10,
    items: [
      { name: 'Bánh gà', priceVnd: 30000 },
      { name: 'Khoai tây tươi chiên', priceVnd: 25000 },
      { name: 'Khoai tây tươi chiên lắc phô mai', priceVnd: 30000 },
      { name: 'Khoai lang kén', priceVnd: 25000 },
      { name: 'Nem chua rán', priceVnd: 30000 },
      { name: 'Kimbap', priceVnd: 25000 },
      { name: 'Cá viên chiên', priceVnd: 25000 },
      { name: 'Xúc xích', priceVnd: 10000 },
      { name: 'Lạp xưởng', priceVnd: 12000 },
      { name: 'Hướng dương', priceVnd: 10000 },
    ],
  },
  {
    name: 'Combo',
    sortOrder: 11,
    items: [
      { name: 'Set gà viên 4 vị sốt + Kimbap', priceVnd: 140000 },
      { name: 'Set to 2 kimbap + Gà viên 4 vị sốt + Khoai tây chiên', priceVnd: 200000 },
      { name: 'Mỳ cay xúc xích + Trà tắc', priceVnd: 35000 },
      { name: 'Mỳ cay rau nấm + Trà tắc', priceVnd: 30000 },
      { name: 'Mỳ ý + Gà rán', priceVnd: 60000 },
    ],
  },
  {
    name: 'Combo đặt lớp',
    sortOrder: 12,
    items: [
      { name: 'Đùi + Xúc xích + Khoai tây + Mỳ ý', priceVnd: 50000 },
      { name: 'Đùi + Khoai tây + Xúc xích', priceVnd: 45000 },
      { name: 'Đùi + Khoai tây + Trà chanh', priceVnd: 40000 },
      { name: 'Gà viên + Khoai tây + Nem chua + Xúc xích', priceVnd: 40000 },
      { name: 'Gà viên + Xúc xích + Kimbap', priceVnd: 40000 },
    ],
  },
];
