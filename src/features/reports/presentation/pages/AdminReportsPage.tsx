import { useEffect, useMemo, useState } from 'react';
import type { FoundationError } from '../../../../core/errors/error-messages';
import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { formatVnd } from '../../../menu/domain/menu-entities';
import { firestoreOrderRepository } from '../../../orders/data/firestore-order-repository';
import type { Order } from '../../../orders/domain/order-entities';
import type { AdminOrderRepository } from '../../../orders/domain/order-repository';
import {
  buildSalesReportSummary,
  formatVnShortDate,
  getReportRangeForPreset,
  type DailySalesPoint,
  type ReportDateRange,
  type ReportPeriodPreset,
} from '../../domain/sales-report';
import './AdminReportsPage.css';

export interface AdminReportsPageProps {
  orderRepository?: Pick<AdminOrderRepository, 'subscribeRecentOrders'>;
  nowProvider?: () => Date;
}

type DailySortMode = 'date-asc' | 'revenue-desc' | 'revenue-asc';

const DAILY_PAGE_SIZE = 5;

export default function AdminReportsPage({
  orderRepository = firestoreOrderRepository,
  nowProvider = () => new Date(),
}: AdminReportsPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FoundationError | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [preset, setPreset] = useState<ReportPeriodPreset>('today');
  const [customRange, setCustomRange] = useState<ReportDateRange>(() =>
    getReportRangeForPreset('today', nowProvider()),
  );
  const [dailySort, setDailySort] = useState<DailySortMode>('date-asc');
  const [dailyPage, setDailyPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsub = orderRepository.subscribeRecentOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
      500,
    );
    return () => unsub();
  }, [orderRepository, retryCount]);

  const activeRange = useMemo(() => {
    if (preset === 'custom') {
      return customRange;
    }
    return getReportRangeForPreset(preset, nowProvider());
  }, [preset, customRange, nowProvider]);

  const summary = useMemo(
    () => buildSalesReportSummary(orders, activeRange),
    [orders, activeRange],
  );

  if (loading) {
    return <AppLoading label={vi.reports.loadingLabel} />;
  }

  if (error) {
    return <AppError error={error} onRetry={() => setRetryCount((c) => c + 1)} />;
  }

  const maxDailyRevenue = Math.max(
    1,
    ...summary.dailyBreakdown.map((point) => point.revenueVnd),
  );
  const maxItemQty = Math.max(1, ...summary.topItems.map((item) => item.quantity));

  const normalizedRange =
    activeRange.fromDate > activeRange.toDate
      ? { fromDate: activeRange.toDate, toDate: activeRange.fromDate }
      : activeRange;

  const dailySectionTitle = (() => {
    const fromLabel = formatVnShortDate(normalizedRange.fromDate);
    const toLabel = formatVnShortDate(normalizedRange.toDate);
    if (preset === 'today') {
      return `${vi.reports.dailyBreakdownTitle} · Hôm nay (${fromLabel})`;
    }
    if (preset === '7d') {
      return `Doanh thu 7 ngày qua (${fromLabel} – ${toLabel})`;
    }
    if (preset === 'month') {
      return `Doanh thu tháng này (${fromLabel} – ${toLabel})`;
    }
    return `Doanh thu từ ${fromLabel} đến ${toLabel}`;
  })();

  const displayedDailyPoints: DailySalesPoint[] = (() => {
    if (summary.dailyBreakdown.length === 0) return [];
    const byDate = new Map(summary.dailyBreakdown.map((d) => [d.dateKey, d]));
    const startMs = Date.parse(`${normalizedRange.fromDate}T00:00:00Z`);
    const endMs = Date.parse(`${normalizedRange.toDate}T00:00:00Z`);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
      return summary.dailyBreakdown;
    }
    const dayCount = Math.floor((endMs - startMs) / (24 * 60 * 60 * 1000)) + 1;
    if (dayCount > 31) {
      return summary.dailyBreakdown;
    }
    const result: DailySalesPoint[] = [];
    for (let i = 0; i < dayCount; i += 1) {
      const d = new Date(startMs + i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      result.push(
        byDate.get(key) ?? {
          dateKey: key,
          label: formatVnShortDate(key),
          completedOrderCount: 0,
          revenueVnd: 0,
        },
      );
    }
    return result;
  })();

  const sortedDailyPoints = [...displayedDailyPoints].sort((a, b) => {
    if (dailySort === 'revenue-desc') {
      if (b.revenueVnd !== a.revenueVnd) return b.revenueVnd - a.revenueVnd;
      return b.dateKey.localeCompare(a.dateKey);
    }
    if (dailySort === 'revenue-asc') {
      if (a.revenueVnd !== b.revenueVnd) return a.revenueVnd - b.revenueVnd;
      return a.dateKey.localeCompare(b.dateKey);
    }
    return a.dateKey.localeCompare(b.dateKey);
  });

  const totalDailyPages = Math.max(1, Math.ceil(sortedDailyPoints.length / DAILY_PAGE_SIZE));
  const safeDailyPage = Math.min(dailyPage, totalDailyPages);
  const paginatedDailyPoints = sortedDailyPoints.slice(
    (safeDailyPage - 1) * DAILY_PAGE_SIZE,
    safeDailyPage * DAILY_PAGE_SIZE,
  );

  function handleSelectPreset(next: Exclude<ReportPeriodPreset, 'custom'>) {
    setPreset(next);
    setCustomRange(getReportRangeForPreset(next, nowProvider()));
    setDailyPage(1);
  }

  return (
    <section className="reports-page" aria-labelledby="admin-reports-title">
      <div className="reports-head">
        <div>
          <h1 id="admin-reports-title" className="foundation-heading">
            {vi.reports.pageTitle}
          </h1>
          <p className="foundation-lead">{vi.reports.pageSubtitle}</p>
        </div>

        <div className="reports-status-pills" aria-label="Tóm tắt trạng thái đơn">
          <span className="reports-pill reports-pill--active tabular-nums">
            {vi.reports.activeOrdersLabel}: {summary.activeOrderCount}
          </span>
          <span className="reports-pill reports-pill--completed tabular-nums">
            {vi.reports.completedOrdersLabel}: {summary.completedOrderCount}
          </span>
          <span className="reports-pill reports-pill--rejected tabular-nums">
            {vi.reports.rejectedOrdersLabel}: {summary.rejectedOrderCount}
          </span>
        </div>
      </div>

      <div className="reports-filter-card">
        <div className="reports-presets" role="group" aria-label={vi.reports.periodFilterLabel}>
          {(
            [
              ['today', vi.reports.presetToday],
              ['7d', vi.reports.preset7d],
              ['month', vi.reports.presetMonth],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`reports-preset-btn${preset === key ? ' reports-preset-btn--active' : ''}`}
              aria-pressed={preset === key}
              onClick={() => handleSelectPreset(key)}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            className={`reports-preset-btn${preset === 'custom' ? ' reports-preset-btn--active' : ''}`}
            aria-pressed={preset === 'custom'}
            onClick={() => setPreset('custom')}
          >
            {vi.reports.presetCustom}
          </button>
        </div>

        <div className="reports-date-inputs">
          <label className="reports-date-field">
            <span>{vi.reports.fromDateLabel}</span>
            <input
              type="date"
              className="reports-date-input"
              value={activeRange.fromDate}
              onChange={(e) => {
                setPreset('custom');
                setDailyPage(1);
                setCustomRange((prev) => ({
                  fromDate: e.target.value || prev.fromDate,
                  toDate: prev.toDate,
                }));
              }}
            />
          </label>
          <label className="reports-date-field">
            <span>{vi.reports.toDateLabel}</span>
            <input
              type="date"
              className="reports-date-input"
              value={activeRange.toDate}
              onChange={(e) => {
                setPreset('custom');
                setDailyPage(1);
                setCustomRange((prev) => ({
                  fromDate: prev.fromDate,
                  toDate: e.target.value || prev.toDate,
                }));
              }}
            />
          </label>
        </div>
      </div>

      <div className="reports-kpis">
        <article className="reports-kpi-card">
          <span className="reports-kpi-label">{vi.reports.totalRevenueLabel}</span>
          <strong className="reports-kpi-value tabular-nums">
            {formatVnd(summary.completedRevenueVnd)}
          </strong>
        </article>
        <article className="reports-kpi-card">
          <span className="reports-kpi-label">{vi.reports.completedCountLabel}</span>
          <strong className="reports-kpi-value tabular-nums">
            {summary.completedOrderCount}
          </strong>
        </article>
        <article className="reports-kpi-card">
          <span className="reports-kpi-label">{vi.reports.averageOrderLabel}</span>
          <strong className="reports-kpi-value tabular-nums">
            {formatVnd(summary.averageOrderValueVnd)}
          </strong>
        </article>
      </div>

      <div className="reports-grid">
        <section className="reports-panel" aria-labelledby="reports-top-items-title">
          <h2 id="reports-top-items-title" className="reports-panel__title">
            {vi.reports.topItemsTitle}
          </h2>
          {summary.topItems.length === 0 ? (
            <AppEmpty
              title={vi.reports.emptyTitle}
              description={vi.reports.emptyTopItemsDescription}
            />
          ) : (
            <ul className="reports-bar-list">
              {summary.topItems.map((item, idx) => {
                const widthPct = Math.max(6, Math.round((item.quantity / maxItemQty) * 100));
                return (
                  <li key={item.key} className="reports-bar-row">
                    <div className="reports-bar-row__head">
                      <span className="reports-bar-row__name">
                        <strong>#{idx + 1}</strong> {item.name}
                        {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                      </span>
                      <span className="reports-bar-row__meta tabular-nums">
                        <strong>{item.quantity}</strong> phần · {formatVnd(item.revenueVnd)}
                      </span>
                    </div>
                    <div className="reports-bar-track" aria-hidden="true">
                      <div className="reports-bar-fill" style={{ width: `${widthPct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="reports-panel" aria-labelledby="reports-daily-title">
          <div className="reports-panel__head">
            <h2 id="reports-daily-title" className="reports-panel__title">
              {dailySectionTitle}
            </h2>
            {sortedDailyPoints.length > 1 ? (
              <div className="reports-sort-pills" role="group" aria-label="Sắp xếp doanh thu theo ngày">
                {(
                  [
                    ['date-asc', 'Theo ngày'],
                    ['revenue-desc', 'Cao nhất'],
                    ['revenue-asc', 'Thấp nhất'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    className={`reports-sort-btn${
                      dailySort === mode ? ' reports-sort-btn--active' : ''
                    }`}
                    aria-pressed={dailySort === mode}
                    onClick={() => {
                      setDailySort(mode);
                      setDailyPage(1);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {paginatedDailyPoints.length === 0 ? (
            <AppEmpty
              title={vi.reports.emptyTitle}
              description={vi.reports.emptyDailyDescription}
            />
          ) : (
            <>
              <ul className="reports-bar-list">
                {paginatedDailyPoints.map((day) => {
                  const widthPct =
                    day.revenueVnd > 0
                      ? Math.max(6, Math.round((day.revenueVnd / maxDailyRevenue) * 100))
                      : 0;
                  return (
                    <li key={day.dateKey} className="reports-bar-row">
                      <div className="reports-bar-row__head">
                        <span className="reports-bar-row__name">
                          <strong>{day.label}</strong> ({day.completedOrderCount} đơn)
                        </span>
                        <strong className="tabular-nums">{formatVnd(day.revenueVnd)}</strong>
                      </div>
                      <div className="reports-bar-track" aria-hidden="true">
                        <div
                          className="reports-bar-fill reports-bar-fill--amber"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              {totalDailyPages > 1 ? (
                <div className="reports-pagination">
                  <button
                    type="button"
                    className="app-btn app-btn--secondary"
                    disabled={safeDailyPage <= 1}
                    onClick={() => setDailyPage((p) => Math.max(1, p - 1))}
                  >
                    Trước
                  </button>
                  <span className="reports-pagination__info tabular-nums">
                    Trang {safeDailyPage} / {totalDailyPages}
                  </span>
                  <button
                    type="button"
                    className="app-btn app-btn--secondary"
                    disabled={safeDailyPage >= totalDailyPages}
                    onClick={() => setDailyPage((p) => Math.min(totalDailyPages, p + 1))}
                  >
                    Sau
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </section>
  );
}
