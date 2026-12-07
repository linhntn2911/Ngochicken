import type { DrinkSizeLabel } from '../../menu/domain/menu-entities';
import type { Order } from '../../orders/domain/order-entities';
import { ACTIVE_QUEUE_STATUSES } from '../../orders/domain/order-transitions';

export type ReportPeriodPreset = 'today' | '7d' | 'month' | 'custom';

export interface ReportDateRange {
  fromDate: string; // YYYY-MM-DD in Asia/Ho_Chi_Minh (UTC+7)
  toDate: string; // YYYY-MM-DD in Asia/Ho_Chi_Minh (UTC+7)
}

export interface DailySalesPoint {
  dateKey: string;
  label: string;
  completedOrderCount: number;
  revenueVnd: number;
}

export interface TopSellingItem {
  key: string;
  name: string;
  sizeLabel?: DrinkSizeLabel | null;
  quantity: number;
  revenueVnd: number;
}

export interface SalesReportSummary {
  completedOrderCount: number;
  completedRevenueVnd: number;
  averageOrderValueVnd: number;
  activeOrderCount: number;
  rejectedOrderCount: number;
  dailyBreakdown: DailySalesPoint[];
  topItems: TopSellingItem[];
}

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export function toVnDateKey(input: Date | string | undefined): string | null {
  if (!input) return null;
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return null;
  const vnTime = new Date(date.getTime() + VN_OFFSET_MS);
  const year = vnTime.getUTCFullYear();
  const month = String(vnTime.getUTCMonth() + 1).padStart(2, '0');
  const day = String(vnTime.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatVnShortDate(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export function getReportRangeForPreset(
  preset: Exclude<ReportPeriodPreset, 'custom'>,
  now: Date = new Date(),
): ReportDateRange {
  const todayKey = toVnDateKey(now) ?? '2026-01-01';
  if (preset === 'today') {
    return { fromDate: todayKey, toDate: todayKey };
  }
  if (preset === '7d') {
    const start = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
    return {
      fromDate: toVnDateKey(start) ?? todayKey,
      toDate: todayKey,
    };
  }
  // 'month': from 1st day of current VN month to today
  return {
    fromDate: `${todayKey.slice(0, 7)}-01`,
    toDate: todayKey,
  };
}

function normalizeRange(range: ReportDateRange): ReportDateRange {
  if (range.fromDate && range.toDate && range.fromDate > range.toDate) {
    return { fromDate: range.toDate, toDate: range.fromDate };
  }
  return range;
}

function getOrderTimestamp(order: Order): string | undefined {
  if (order.status === 'completed') {
    return order.completedAt ?? order.updatedAt ?? order.createdAt;
  }
  if (order.status === 'rejected') {
    return order.rejectedAt ?? order.updatedAt ?? order.createdAt;
  }
  return order.updatedAt ?? order.createdAt;
}

export function buildSalesReportSummary(
  orders: readonly Order[],
  rawRange: ReportDateRange,
): SalesReportSummary {
  const range = normalizeRange(rawRange);
  let completedOrderCount = 0;
  let completedRevenueVnd = 0;
  let activeOrderCount = 0;
  let rejectedOrderCount = 0;

  const dailyMap = new Map<string, DailySalesPoint>();
  const itemMap = new Map<string, TopSellingItem>();

  for (const order of orders) {
    if (ACTIVE_QUEUE_STATUSES.has(order.status)) {
      activeOrderCount += 1;
      continue;
    }

    const dateKey = toVnDateKey(getOrderTimestamp(order));
    if (!dateKey || dateKey < range.fromDate || dateKey > range.toDate) {
      continue;
    }

    if (order.status === 'rejected') {
      rejectedOrderCount += 1;
      continue;
    }

    if (order.status !== 'completed') {
      continue;
    }

    completedOrderCount += 1;
    completedRevenueVnd += order.totalAmountVnd;

    const existingDay = dailyMap.get(dateKey);
    if (existingDay) {
      existingDay.completedOrderCount += 1;
      existingDay.revenueVnd += order.totalAmountVnd;
    } else {
      dailyMap.set(dateKey, {
        dateKey,
        label: formatVnShortDate(dateKey),
        completedOrderCount: 1,
        revenueVnd: order.totalAmountVnd,
      });
    }

    for (const line of order.items) {
      if (line.quantity <= 0) continue;
      const key = `${line.menuItemId}::${line.sizeLabel ?? 'std'}`;
      const existingItem = itemMap.get(key);
      if (existingItem) {
        existingItem.quantity += line.quantity;
        existingItem.revenueVnd += line.lineTotalVnd;
      } else {
        itemMap.set(key, {
          key,
          name: line.name,
          sizeLabel: line.sizeLabel ?? null,
          quantity: line.quantity,
          revenueVnd: line.lineTotalVnd,
        });
      }
    }
  }

  const averageOrderValueVnd =
    completedOrderCount > 0 ? Math.round(completedRevenueVnd / completedOrderCount) : 0;

  const dailyBreakdown = Array.from(dailyMap.values()).sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey),
  );

  const topItems = Array.from(itemMap.values()).sort((a, b) => {
    if (b.quantity !== a.quantity) return b.quantity - a.quantity;
    return b.revenueVnd - a.revenueVnd;
  });

  return {
    completedOrderCount,
    completedRevenueVnd,
    averageOrderValueVnd,
    activeOrderCount,
    rejectedOrderCount,
    dailyBreakdown,
    topItems,
  };
}
