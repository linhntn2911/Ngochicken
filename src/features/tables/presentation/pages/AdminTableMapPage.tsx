import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { useAuthSession } from '../../../auth/presentation/useAuthSession';
import { formatVnd } from '../../../menu/domain/menu-entities';
import { firestoreOrderRepository } from '../../../orders/data/firestore-order-repository';
import {
  TAKEAWAY_TABLE_ID,
  type Order,
} from '../../../orders/domain/order-entities';
import type { AdminOrderRepository } from '../../../orders/domain/order-repository';
import { ACTIVE_QUEUE_STATUSES } from '../../../orders/domain/order-transitions';
import { createPrintableQrCardPng, generateTableQrDataUrl } from '../../data/qr-generator';
import { mapTableError } from '../../data/table-mapper';
import {
  buildTableOrderUrl,
  INITIAL_FLOOR_PLAN,
  type DiningTable,
  type TableFormInput,
} from '../../domain/table-layout';
import type { TableRepository } from '../../domain/table-repository';
import { useAdminTables } from '../useAdminTables';
import './AdminTableMapPage.css';

interface QrMap {
  [tableId: string]: string;
}

export interface AdminTableMapPageProps {
  repository?: TableRepository;
  orderRepository?: Pick<AdminOrderRepository, 'subscribeRecentOrders'> &
    Partial<Pick<AdminOrderRepository, 'transitionOrderStatus'>>;
}

const EMPTY_FORM: TableFormInput = {
  code: '',
  name: '',
  row: 1,
  column: 1,
  sortOrder: 9,
};

export default function AdminTableMapPage({
  repository,
  orderRepository = firestoreOrderRepository,
}: AdminTableMapPageProps) {
  const { state: authState } = useAuthSession();
  const actorUid = authState.status === 'authenticated' ? authState.profile.uid : '';
  const {
    tables,
    loading,
    error,
    createTable,
    updateTable,
    toggleTableActive,
    rotateQrToken,
    deleteTable,
  } = useAdminTables(actorUid, repository);

  const [selectedId, setSelectedId] = useState<string>('');
  const [qrMap, setQrMap] = useState<QrMap>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [formInput, setFormInput] = useState<TableFormInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    try {
      const unsub = orderRepository.subscribeRecentOrders(
        (data) => setOrders(data),
        () => setOrders([]),
        80,
      );
      return () => unsub();
    } catch {
      return undefined;
    }
  }, [orderRepository]);

  const activeDueByTable = useMemo(() => {
    const map = new Map<string, number>();
    for (const order of orders) {
      if (!ACTIVE_QUEUE_STATUSES.has(order.status)) continue;
      map.set(order.tableId, (map.get(order.tableId) ?? 0) + order.totalAmountVnd);
    }
    return map;
  }, [orders]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  const selectedTable = tables.find((t) => t.id === selectedId) ?? tables[0];
  const activeCount = tables.filter((t) => t.isActive).length;
  const selectedTableActiveOrders = useMemo(
    () =>
      selectedTable
        ? orders.filter(
            (order) =>
              order.tableId === selectedTable.id && ACTIVE_QUEUE_STATUSES.has(order.status),
          )
        : [],
    [orders, selectedTable],
  );
  const selectedTableDue = selectedTable ? (activeDueByTable.get(selectedTable.id) ?? 0) : 0;

  useEffect(() => {
    if (!selectedId && tables[0]) {
      setSelectedId(tables[0].id);
    }
  }, [selectedId, tables]);

  useEffect(() => {
    let cancelled = false;

    async function buildAllQrs() {
      const entries = await Promise.all(
        tables.map(async (table) => {
          const url = buildTableOrderUrl(origin, table.qrToken);
          const dataUrl = await generateTableQrDataUrl(url);
          return [table.id, dataUrl] as const;
        }),
      );
      if (!cancelled) {
        setQrMap(Object.fromEntries(entries));
      }
    }

    if (tables.length > 0) {
      void buildAllQrs();
    } else {
      setQrMap({});
    }
    return () => {
      cancelled = true;
    };
  }, [origin, tables]);

  function openCreateForm() {
    setFormMode('create');
    setFormError(null);
    setFeedback(null);
    setFormInput({
      code: '',
      name: '',
      row: Math.max(1, Math.ceil((tables.length + 1) / 2)),
      column: (tables.length % 2) + 1,
      sortOrder: tables.length + 1,
    });
  }

  function openEditForm(table: DiningTable) {
    setFormMode('edit');
    setFormError(null);
    setFeedback(null);
    setFormInput({
      code: table.code,
      name: table.name,
      row: table.row,
      column: table.column,
      sortOrder: table.sortOrder,
    });
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setBusyAction(true);

    try {
      if (formMode === 'create') {
        const created = await createTable(formInput);
        setSelectedId(created.id);
        setFormMode('closed');
      } else if (formMode === 'edit' && selectedTable) {
        await updateTable(selectedTable.id, formInput);
        setFormMode('closed');
      }
    } catch (err) {
      setFormError(mapTableError(err).userMessage);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleToggleStatus(table: DiningTable) {
    setBusyAction(true);
    setFeedback(null);
    try {
      await toggleTableActive(table.id, !table.isActive);
    } catch (err) {
      setFeedback(mapTableError(err).userMessage);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRotateQr(table: DiningTable) {
    setBusyAction(true);
    setFeedback(null);
    try {
      await rotateQrToken(table.id);
      setFeedback(vi.tables.rotateQrSuccess);
    } catch (err) {
      setFeedback(mapTableError(err).userMessage);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteTable(table: DiningTable) {
    setBusyAction(true);
    setFeedback(null);
    try {
      await deleteTable(table.id);
      setConfirmDeleteId(null);
      setSelectedId('');
      setFeedback(vi.tables.deleteSuccess);
    } catch (err) {
      setFeedback(mapTableError(err).userMessage);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDownloadQr(table: DiningTable) {
    setDownloading(true);
    try {
      const url = buildTableOrderUrl(origin, table.qrToken);
      const cardPng = await createPrintableQrCardPng(url, table.name, table.code);
      const link = document.createElement('a');
      link.href = cardPng;
      link.download = `ngo-chicken-${table.code.toLowerCase()}-qr.png`;
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyUrl(table: DiningTable) {
    const url = buildTableOrderUrl(origin, table.qrToken);
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopiedId(table.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }

  async function handleConfirmTableOrders(targetTable: DiningTable | undefined = selectedTable) {
    if (!targetTable || !orderRepository.transitionOrderStatus) {
      return;
    }
    const newOrders = orders.filter(
      (order) => order.tableId === targetTable.id && order.status === 'new',
    );
    if (newOrders.length === 0) {
      return;
    }
    setBusyAction(true);
    setFeedback(null);
    try {
      const transition = orderRepository.transitionOrderStatus;
      await Promise.all(
        newOrders.map((order) =>
          transition({
            orderId: order.id,
            expectedFromStatus: 'new',
            toStatus: 'confirmed',
          }),
        ),
      );
      setFeedback(`Đã xác nhận ${newOrders.length} đơn mới cho ${targetTable.name}.`);
    } catch {
      setFeedback('Không thể xác nhận đơn của bàn này. Vui lòng thử lại.');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCompleteTableOrders(targetTable: DiningTable | undefined = selectedTable) {
    if (!targetTable || !orderRepository.transitionOrderStatus) {
      return;
    }
    const targetOrders = orders.filter(
      (order) => order.tableId === targetTable.id && ACTIVE_QUEUE_STATUSES.has(order.status),
    );
    if (targetOrders.length === 0) {
      return;
    }
    setBusyAction(true);
    setFeedback(null);
    try {
      const transition = orderRepository.transitionOrderStatus;
      await Promise.all(
        targetOrders.map(async (order) => {
          let currentStatus = order.status;
          if (currentStatus === 'new') {
            const confirmed = await transition({
              orderId: order.id,
              expectedFromStatus: 'new',
              toStatus: 'confirmed',
            });
            currentStatus = confirmed.status;
          } else if (currentStatus === 'preparing') {
            const ready = await transition({
              orderId: order.id,
              expectedFromStatus: 'preparing',
              toStatus: 'ready',
            });
            currentStatus = ready.status;
          }
          if (currentStatus === 'confirmed' || currentStatus === 'ready') {
            await transition({
              orderId: order.id,
              expectedFromStatus: currentStatus,
              toStatus: 'completed',
            });
          }
        }),
      );
      setFeedback(`Đã hoàn tất thanh toán cho ${targetTable.name}.`);
    } catch {
      setFeedback('Không thể hoàn tất tất cả đơn của bàn này. Vui lòng thử lại.');
    } finally {
      setBusyAction(false);
    }
  }

  if (loading) {
    return <AppLoading />;
  }

  if (error) {
    return <AppError error={error} />;
  }

  const selectedUrl = selectedTable ? buildTableOrderUrl(origin, selectedTable.qrToken) : '';
  const selectedQr = selectedTable ? qrMap[selectedTable.id] : undefined;

  return (
    <section aria-labelledby="table-map-title">
      <div className="table-map-header">
        <div>
          <h1 id="table-map-title" className="foundation-heading">
            {vi.tables.pageTitle}
          </h1>
          <div className="table-map-summary">
            <span>Tổng số: {tables.length} bàn</span>
            <span>·</span>
            <span>Đang phục vụ: {activeCount} bàn</span>
          </div>
        </div>

        <div className="qr-actions">
          <Link
            to={`/admin/orders/new?tableId=${TAKEAWAY_TABLE_ID}`}
            className="app-btn app-btn--secondary"
          >
            Tạo đơn mang về
          </Link>
          <button type="button" className="app-btn app-btn--secondary" onClick={openCreateForm}>
            {vi.tables.addTableButton}
          </button>
          <button
            type="button"
            className="app-btn app-btn--primary"
            disabled={tables.length === 0}
            onClick={() => window.print()}
          >
            In tất cả {tables.length} mã QR
          </button>
        </div>
      </div>

      {formMode !== 'closed' ? (
        <form className="table-form-card" onSubmit={handleFormSubmit} noValidate>
          <h2 className="app-state-title">
            {formMode === 'create' ? vi.tables.addTableButton : vi.tables.editTableButton}
          </h2>

          <div className="table-form-grid">
            <div className="table-form-field">
              <label htmlFor="table-code" className="table-form-label">
                {vi.tables.formCodeLabel}
              </label>
              <input
                id="table-code"
                className="table-form-input"
                value={formInput.code}
                onChange={(e) => setFormInput((p) => ({ ...p, code: e.target.value }))}
                placeholder="VD: BAN-09"
                disabled={busyAction}
              />
            </div>

            <div className="table-form-field">
              <label htmlFor="table-name" className="table-form-label">
                {vi.tables.formNameLabel}
              </label>
              <input
                id="table-name"
                className="table-form-input"
                value={formInput.name}
                onChange={(e) => setFormInput((p) => ({ ...p, name: e.target.value }))}
                placeholder="VD: Bàn 9"
                disabled={busyAction}
              />
            </div>

            <div className="table-form-field">
              <label htmlFor="table-row" className="table-form-label">
                {vi.tables.formRowLabel}
              </label>
              <input
                id="table-row"
                type="number"
                min={1}
                max={20}
                className="table-form-input"
                value={formInput.row}
                onChange={(e) => setFormInput((p) => ({ ...p, row: Number(e.target.value) }))}
                disabled={busyAction}
              />
            </div>

            <div className="table-form-field">
              <label htmlFor="table-column" className="table-form-label">
                {vi.tables.formColumnLabel}
              </label>
              <input
                id="table-column"
                type="number"
                min={1}
                max={4}
                className="table-form-input"
                value={formInput.column}
                onChange={(e) => setFormInput((p) => ({ ...p, column: Number(e.target.value) }))}
                disabled={busyAction}
              />
            </div>

            <div className="table-form-field">
              <label htmlFor="table-sort" className="table-form-label">
                {vi.tables.formSortOrderLabel}
              </label>
              <input
                id="table-sort"
                type="number"
                min={1}
                className="table-form-input"
                value={formInput.sortOrder}
                onChange={(e) =>
                  setFormInput((p) => ({ ...p, sortOrder: Number(e.target.value) }))
                }
                disabled={busyAction}
              />
            </div>
          </div>

          {formError ? (
            <p className="table-form-error" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="app-state-actions">
            <button type="submit" className="app-btn app-btn--primary" disabled={busyAction}>
              {vi.tables.saveTableButton}
            </button>
            <button
              type="button"
              className="app-btn app-btn--secondary"
              disabled={busyAction}
              onClick={() => setFormMode('closed')}
            >
              {vi.tables.cancelEditButton}
            </button>
          </div>
        </form>
      ) : null}

      {tables.length === 0 ? (
        <AppEmpty
          title="Chưa có bàn nào"
          description="Hãy bấm Thêm bàn mới để tạo bàn và mã QR cho quán."
          actionLabel={vi.tables.addTableButton}
          onAction={openCreateForm}
        />
      ) : (
        <div className="table-map-workspace">
          <div className="floor-plan-card">
            <h2 className="app-state-title">{vi.tables.floorPlanTitle}</h2>
            <p className="app-state-description">{vi.tables.floorPlanHint}</p>

            <div className="floor-plan-grid" aria-label="Sơ đồ bàn quán Ngô Chicken">
              {tables.map((table) => {
                const isSelected = table.id === selectedTable?.id;
                const dueAmount = activeDueByTable.get(table.id) ?? 0;
                const hasNewOrders = orders.some(
                  (order) => order.tableId === table.id && order.status === 'new',
                );
                return (
                  <div
                    key={table.id}
                    style={{ gridRow: table.row, gridColumn: table.column }}
                    className={`table-tile${isSelected ? ' table-tile--selected' : ''}${
                      !table.isActive ? ' table-tile--paused' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="table-tile__trigger"
                      onClick={() => {
                        setSelectedId(table.id);
                        setConfirmDeleteId(null);
                        setFeedback(null);
                      }}
                      aria-pressed={isSelected}
                    >
                      <div className="table-tile__top">
                        <span className="table-tile__name">{table.name}</span>
                        <span
                          className={`table-tile__status ${
                            table.isActive
                              ? 'table-tile__status--active'
                              : 'table-tile__status--paused'
                          }`}
                        >
                          {table.isActive ? 'Hoạt động' : 'Tạm khóa'}
                        </span>
                      </div>
                      <span className="table-tile__code">Mã: {table.code}</span>
                      {dueAmount > 0 ? (
                        <span className="table-tile__due tabular-nums">
                          Cần thu: {formatVnd(dueAmount)}
                        </span>
                      ) : null}
                    </button>
                    {dueAmount > 0 ? (
                      <div className="table-tile__actions">
                        {hasNewOrders ? (
                          <button
                            type="button"
                            className="table-tile__confirm-btn"
                            disabled={busyAction}
                            onClick={() => void handleConfirmTableOrders(table)}
                          >
                            Xác nhận đơn
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="table-tile__complete-btn"
                            disabled={busyAction}
                            onClick={() => void handleCompleteTableOrders(table)}
                          >
                            Hoàn tất đơn
                          </button>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="entrance-bar" aria-label={INITIAL_FLOOR_PLAN.entranceLabel}>
              ── {INITIAL_FLOOR_PLAN.entranceLabel.toUpperCase()} ──
            </div>
          </div>

          {selectedTable ? (
            <aside className="qr-inspector-card" aria-label={`Chi tiết ${selectedTable.name}`}>
              <h2 className="app-state-title">
                {selectedTable.name} ({selectedTable.code})
              </h2>
              <p className="app-state-description">
                Trạng thái: {selectedTable.isActive ? 'Đang mở gọi món' : 'Đang tạm khóa'}
              </p>

              {feedback ? <p className="table-feedback-ok">{feedback}</p> : null}

              {selectedTableActiveOrders.length > 0 ? (
                <div className="table-settlement-box">
                  <div className="table-settlement-box__info">
                    <strong className="tabular-nums">
                      Cần thu: {formatVnd(selectedTableDue)}
                    </strong>
                    <span>{selectedTableActiveOrders.length} đơn chưa hoàn tất</span>
                  </div>
                  <div className="qr-actions">
                    {selectedTableActiveOrders.some((order) => order.status === 'new') ? (
                      <button
                        type="button"
                        className="app-btn app-btn--secondary"
                        disabled={busyAction}
                        onClick={() => void handleConfirmTableOrders(selectedTable)}
                      >
                        Xác nhận đơn
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="app-btn app-btn--primary"
                        disabled={busyAction}
                        onClick={() => void handleCompleteTableOrders(selectedTable)}
                      >
                        Hoàn tất đơn
                      </button>
                    )}
                  </div>
                </div>
              ) : null}

              <div className="qr-preview-box">
                {selectedQr ? (
                  <img
                    src={selectedQr}
                    alt={`Mã QR gọi món cho ${selectedTable.name}`}
                    className="qr-preview-img"
                  />
                ) : (
                  <p className="app-state-description">Đang tạo mã QR...</p>
                )}
                <div className="qr-url-box">{selectedUrl}</div>
              </div>

              <div className="qr-actions">
                {selectedTable.isActive ? (
                  <Link
                    to={`/admin/orders/new?tableId=${selectedTable.id}`}
                    className="app-btn app-btn--primary"
                  >
                    Thêm / bớt món
                  </Link>
                ) : null}
                <button
                  type="button"
                  className="app-btn app-btn--primary"
                  disabled={downloading}
                  onClick={() => void handleDownloadQr(selectedTable)}
                >
                  {downloading ? 'Đang tạo ảnh...' : 'Tải ảnh QR (PNG)'}
                </button>

                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  onClick={() => void handleCopyUrl(selectedTable)}
                >
                  {copiedId === selectedTable.id ? 'Đã chép link' : 'Chép link'}
                </button>

                <a
                  href={`/?token=${encodeURIComponent(selectedTable.qrToken)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="app-btn app-btn--secondary"
                >
                  Mở thử giao diện khách
                </a>

                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  disabled={busyAction}
                  onClick={() => openEditForm(selectedTable)}
                >
                  {vi.tables.editTableButton}
                </button>

                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  disabled={busyAction}
                  onClick={() => void handleToggleStatus(selectedTable)}
                >
                  {selectedTable.isActive ? 'Tạm khóa bàn' : 'Mở lại bàn'}
                </button>

                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  disabled={busyAction}
                  onClick={() => void handleRotateQr(selectedTable)}
                >
                  {vi.tables.rotateQrButton}
                </button>

                {confirmDeleteId === selectedTable.id ? (
                  <>
                    <button
                      type="button"
                      className="app-btn app-btn--danger"
                      disabled={busyAction}
                      onClick={() => void handleDeleteTable(selectedTable)}
                    >
                      {vi.tables.deleteConfirmButton}
                    </button>
                    <button
                      type="button"
                      className="app-btn app-btn--secondary"
                      disabled={busyAction}
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      {vi.tables.cancelEditButton}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="app-btn app-btn--danger"
                    disabled={busyAction}
                    onClick={() => setConfirmDeleteId(selectedTable.id)}
                  >
                    {vi.tables.deleteTableButton}
                  </button>
                )}
              </div>
              {confirmDeleteId === selectedTable.id ? (
                <p className="table-form-error" role="status">
                  {vi.tables.deleteConfirmPrompt}
                </p>
              ) : null}
            </aside>
          ) : null}
        </div>
      )}

      <div className="qr-print-grid" aria-hidden="true">
        {tables.map((table) => (
          <div key={table.id} className="qr-print-item">
            <h3>Ngô Chicken · {table.name}</h3>
            {qrMap[table.id] ? <img src={qrMap[table.id]} alt="" /> : null}
            <p>Quét mã để gọi món ({table.code})</p>
          </div>
        ))}
      </div>
    </section>
  );
}
