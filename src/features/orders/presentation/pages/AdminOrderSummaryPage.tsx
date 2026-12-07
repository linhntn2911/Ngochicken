import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { FoundationError } from '../../../../core/errors/error-messages';
import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { firestoreOrderRepository } from '../../data/firestore-order-repository';
import type { Order } from '../../domain/order-entities';
import type { AdminOrderRepository } from '../../domain/order-repository';
import { buildActiveDishSummary } from '../../domain/order-summary';
import './AdminOrderSummaryPage.css';

export interface AdminOrderSummaryPageProps {
  repository?: Pick<AdminOrderRepository, 'subscribeRecentOrders'>;
}

const SUMMARY_TABLES_PAGE_SIZE = 4;

export default function AdminOrderSummaryPage({
  repository = firestoreOrderRepository,
}: AdminOrderSummaryPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FoundationError | null>(null);
  const [tablePage, setTablePage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const unsub = repository.subscribeRecentOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [repository]);

  const summary = useMemo(() => buildActiveDishSummary(orders), [orders]);
  const totalTablePages = Math.max(1, Math.ceil(summary.byTable.length / SUMMARY_TABLES_PAGE_SIZE));
  const safeTablePage = Math.min(tablePage, totalTablePages);
  const visibleTables = useMemo(() => {
    const start = (safeTablePage - 1) * SUMMARY_TABLES_PAGE_SIZE;
    return summary.byTable.slice(start, start + SUMMARY_TABLES_PAGE_SIZE);
  }, [summary.byTable, safeTablePage]);

  if (loading) return <AppLoading label={vi.states.loadingDefault} />;
  if (error) return <AppError error={error} />;

  return (
    <div className="order-summary-page">
      <div className="order-summary-page__head">
        <div>
          <h1 className="order-summary-page__title">{vi.orders.admin.summaryPageTitle}</h1>
          <p className="order-summary-page__sub">
            {vi.orders.admin.activeQueueTitle}: {summary.activeOrderCount}
          </p>
        </div>
        <Link to="/admin/orders" className="app-btn app-btn--secondary">
          {vi.orders.admin.summaryBackButton}
        </Link>
      </div>

      {summary.activeOrderCount === 0 ? (
        <AppEmpty
          title={vi.orders.admin.summaryEmptyTitle}
          description={vi.orders.admin.summaryEmptyDescription}
        />
      ) : (
        <>
          <section className="order-summary-section" aria-labelledby="summary-by-table-title">
            <h2 id="summary-by-table-title" className="order-summary-section__title">
              {vi.orders.admin.summaryByTableTitle}
            </h2>
            <div className="order-summary-tables">
              {visibleTables.map((table) => (
                <article key={table.tableId} className="order-summary-card">
                  <div className="order-summary-card__head">
                    <strong>{table.tableName}</strong>
                    <span className="order-summary-card__count tabular-nums">
                      {table.totalQuantity} món
                    </span>
                  </div>
                  <ul className="order-summary-list">
                    {table.items.map((item) => (
                      <li key={item.key} className="order-summary-list__item">
                        <div className="order-summary-list__row">
                          <span>
                            {item.name}
                            {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                          </span>
                          <strong className="order-summary-qty tabular-nums">
                            x{item.quantity}
                          </strong>
                        </div>
                        {item.notes.length > 0 ? (
                          <div className="order-summary-list__notes">
                            {item.notes.join(' · ')}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            {totalTablePages > 1 ? (
              <div className="order-summary-pagination" role="navigation" aria-label="Phân trang bàn">
                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  disabled={safeTablePage <= 1}
                  onClick={() => setTablePage(safeTablePage - 1)}
                >
                  {vi.orders.admin.prevPageButton}
                </button>
                <span className="order-summary-pagination__info tabular-nums">
                  {vi.orders.admin.pageIndicator} {safeTablePage} / {totalTablePages}
                </span>
                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  disabled={safeTablePage >= totalTablePages}
                  onClick={() => setTablePage(safeTablePage + 1)}
                >
                  {vi.orders.admin.nextPageButton}
                </button>
              </div>
            ) : null}
          </section>

          <section className="order-summary-section" aria-labelledby="summary-total-items-title">
            <h2 id="summary-total-items-title" className="order-summary-section__title">
              {vi.orders.admin.summaryTotalItemsTitle}
            </h2>
            <div className="order-summary-card">
              <ul className="order-summary-list">
                {summary.totalByItem.map((item) => (
                  <li key={item.key} className="order-summary-list__item">
                    <div className="order-summary-list__row">
                      <span>
                        {item.name}
                        {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                      </span>
                      <strong className="order-summary-qty tabular-nums">x{item.quantity}</strong>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
