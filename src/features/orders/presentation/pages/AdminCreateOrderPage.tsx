import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toSafeFoundationError, type FoundationError } from '../../../../core/errors/error-messages';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { useAuthSession } from '../../../auth/presentation/useAuthSession';
import {
  addCartItem,
  computeCartSummary,
  removeCartItem,
  updateCartItemNote,
  updateCartItemQuantity,
  type CartItem,
} from '../../../cart/domain/cart-entities';
import { formatVnd, type DrinkSizeLabel } from '../../../menu/domain/menu-entities';
import type { MenuRepository } from '../../../menu/domain/menu-repository';
import { usePublicMenu } from '../../../menu/presentation/usePublicMenu';
import type { TableRepository } from '../../../tables/domain/table-repository';
import { useAdminTables } from '../../../tables/presentation/useAdminTables';
import { firestoreOrderRepository } from '../../data/firestore-order-repository';
import {
  TAKEAWAY_TABLE_ID,
  TAKEAWAY_TABLE_NAME,
  type Order,
} from '../../domain/order-entities';
import type { AdminOrderRepository } from '../../domain/order-repository';
import { ACTIVE_QUEUE_STATUSES } from '../../domain/order-transitions';
import './AdminCreateOrderPage.css';

export interface AdminCreateOrderPageProps {
  tableRepository?: TableRepository;
  menuRepository?: MenuRepository;
  orderRepository?: Pick<AdminOrderRepository, 'createAdminTableOrder'> &
    Partial<Pick<AdminOrderRepository, 'subscribeRecentOrders' | 'adjustAdminOrderItems'>>;
}

export default function AdminCreateOrderPage({
  tableRepository,
  menuRepository,
  orderRepository = firestoreOrderRepository,
}: AdminCreateOrderPageProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state: authState } = useAuthSession();
  const actorUid = authState.status === 'authenticated' ? authState.profile.uid : '';

  const { tables, loading: tablesLoading, error: tablesError } = useAdminTables(
    actorUid,
    tableRepository,
  );
  const { items, loading: menuLoading, error: menuError } = usePublicMenu(menuRepository);

  const activeTables = useMemo(() => tables.filter((t) => t.isActive), [tables]);
  const initialTableId = searchParams.get('tableId') ?? '';
  const [selectedTableId, setSelectedTableId] = useState(initialTableId);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, DrinkSizeLabel>>({});
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [adjustFeedback, setAdjustFeedback] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<FoundationError | null>(null);

  useEffect(() => {
    if (!orderRepository.subscribeRecentOrders) return undefined;
    try {
      const unsub = orderRepository.subscribeRecentOrders(
        (data) => setOrders(data),
        () => setOrders([]),
      );
      return () => unsub();
    } catch {
      return undefined;
    }
  }, [orderRepository]);

  const effectiveTableId =
    selectedTableId === TAKEAWAY_TABLE_ID
      ? TAKEAWAY_TABLE_ID
      : (activeTables.find((t) => t.id === selectedTableId)?.id ?? activeTables[0]?.id ?? '');

  const isTakeaway = effectiveTableId === TAKEAWAY_TABLE_ID;

  const activeTableOrders = useMemo(
    () =>
      isTakeaway
        ? []
        : orders.filter(
            (order) => order.tableId === effectiveTableId && ACTIVE_QUEUE_STATUSES.has(order.status),
          ),
    [orders, effectiveTableId, isTakeaway],
  );

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => item.isAvailable && (!q || item.name.toLowerCase().includes(q)));
  }, [items, searchQuery]);

  const summary = useMemo(() => computeCartSummary(cartItems), [cartItems]);

  if (tablesLoading || menuLoading) return <AppLoading label="Đang tải bàn và thực đơn..." />;
  if (tablesError) return <AppError error={tablesError} />;
  if (menuError) return <AppError error={menuError} />;

  async function handleAdjustExistingItem(order: Order, itemIndex: number, nextQuantity: number) {
    if (!orderRepository.adjustAdminOrderItems || adjusting) return;
    setAdjusting(true);
    setSubmitError(null);
    setAdjustFeedback(null);
    try {
      const nextItems = order.items
        .map((line, idx) =>
          idx === itemIndex
            ? {
                ...line,
                quantity: nextQuantity,
                lineTotalVnd: line.unitPriceVnd * nextQuantity,
              }
            : line,
        )
        .filter((line) => line.quantity > 0);
      await orderRepository.adjustAdminOrderItems({
        orderId: order.id,
        items: nextItems,
        reason: 'Hết món',
      });
      setAdjustFeedback(
        nextItems.length === 0
          ? `Đã hủy đơn ${order.orderCode} do hết món.`
          : `Đã cập nhật món trong đơn ${order.orderCode}.`,
      );
    } catch (err) {
      setSubmitError(toSafeFoundationError(err, 'ADMIN_ORDER_NETWORK_ERROR'));
    } finally {
      setAdjusting(false);
    }
  }

  async function handleSubmitOrder() {
    if (!effectiveTableId || cartItems.length === 0 || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await orderRepository.createAdminTableOrder?.({
        tableId: effectiveTableId,
        items: cartItems.map((line) => ({
          menuItemId: line.menuItemId,
          sizeLabel: line.sizeLabel,
          quantity: line.quantity,
          note: line.note,
        })),
      });
      navigate('/admin/orders');
    } catch (err) {
      setSubmitError(toSafeFoundationError(err, 'ADMIN_ORDER_NETWORK_ERROR'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-create-order">
      <div className="admin-create-order__head">
        <h1 className="admin-create-order__title">
          {isTakeaway ? 'Tạo đơn mang về' : 'Thêm / bớt món cho bàn'}
        </h1>
        <Link to="/admin/orders" className="app-btn app-btn--secondary">
          Quay lại Đơn hàng
        </Link>
      </div>

      {activeTables.length === 0 && !isTakeaway ? (
        <AppEmpty
          title="Chưa có bàn đang hoạt động"
          description="Hãy mở ít nhất một bàn trong mục Bàn & QR trước khi tạo đơn."
        />
      ) : (
        <div className="admin-create-order__grid">
          <section className="admin-create-order__panel">
            <label className="admin-create-order__field">
              <span>Chọn bàn / hình thức</span>
              <select
                className="admin-create-order__input"
                value={effectiveTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
              >
                <option value={TAKEAWAY_TABLE_ID}>{TAKEAWAY_TABLE_NAME} (Đơn mang về)</option>
                {activeTables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.code})
                  </option>
                ))}
              </select>
            </label>

            <input
              type="search"
              className="admin-create-order__input"
              placeholder="Tìm món cần thêm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <ul className="admin-create-order__menu-list">
              {filteredMenu.map((item) => {
                const hasVariants = Boolean(item.variants && item.variants.length > 0);
                const activeSize: DrinkSizeLabel | undefined = hasVariants
                  ? (selectedSizes[item.id] ?? item.variants?.[0]?.label)
                  : undefined;
                const activePrice =
                  activeSize && item.variants
                    ? (item.variants.find((v) => v.label === activeSize)?.priceVnd ?? item.priceVnd)
                    : item.priceVnd;

                return (
                  <li key={item.id} className="admin-create-order__menu-row">
                    <div>
                      <strong>{item.name}</strong>
                      <div className="admin-create-order__price">{formatVnd(activePrice)}</div>
                      {hasVariants && item.variants ? (
                        <div className="admin-create-order__sizes">
                          {item.variants.map((v) => (
                            <button
                              key={v.label}
                              type="button"
                              aria-pressed={activeSize === v.label}
                              className={`size-pill-btn${
                                activeSize === v.label ? ' size-pill-btn--active' : ''
                              }`}
                              onClick={() =>
                                setSelectedSizes((prev) => ({ ...prev, [item.id]: v.label }))
                              }
                            >
                              Size {v.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      className="app-btn app-btn--primary"
                      aria-label={`Thêm ${item.name}`}
                      onClick={() =>
                        setCartItems((prev) => addCartItem(prev, item, { sizeLabel: activeSize }))
                      }
                    >
                      + Thêm
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="admin-create-order__panel">
            {activeTableOrders.length > 0 ? (
              <div className="admin-create-order__existing">
                <h2 className="admin-create-order__subtitle">
                  Món đang gọi tại bàn ({activeTableOrders.length} đơn)
                </h2>
                {adjustFeedback ? (
                  <p className="table-feedback-ok" role="status">
                    {adjustFeedback}
                  </p>
                ) : null}
                <ul className="admin-create-order__cart-list">
                  {activeTableOrders.map((order) =>
                    order.items.map((line, idx) => (
                      <li
                        key={`${order.id}-${line.menuItemId}-${line.sizeLabel ?? 'std'}-${idx}`}
                        className="admin-create-order__cart-item"
                      >
                        <div className="admin-create-order__cart-top">
                          <strong>
                            {line.name}
                            {line.sizeLabel ? ` (Size ${line.sizeLabel})` : ''} · x{line.quantity}
                          </strong>
                          <strong className="tabular-nums">{formatVnd(line.lineTotalVnd)}</strong>
                        </div>
                        <div className="admin-create-order__cart-controls">
                          <span className="table-tile__code">Đơn {order.orderCode}</span>
                          <div className="qty-stepper">
                            {line.quantity > 1 ? (
                              <button
                                type="button"
                                className="qty-btn"
                                disabled={adjusting}
                                aria-label={`Giảm ${line.name}`}
                                onClick={() =>
                                  void handleAdjustExistingItem(order, idx, line.quantity - 1)
                                }
                              >
                                −1
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className="app-btn app-btn--danger"
                              disabled={adjusting}
                              onClick={() => void handleAdjustExistingItem(order, idx, 0)}
                            >
                              Xóa (hết món)
                            </button>
                          </div>
                        </div>
                      </li>
                    )),
                  )}
                </ul>
              </div>
            ) : null}

            <h2 className="admin-create-order__subtitle">
              Thêm món mới ({summary.totalQuantity} món)
            </h2>

            {submitError ? (
              <div className="admin-orders-alert" role="alert">
                {submitError.userMessage}
              </div>
            ) : null}

            {cartItems.length === 0 ? (
              <AppEmpty
                title="Chưa chọn món nào"
                description="Bấm + Thêm ở danh sách món để thêm vào đơn cho bàn."
              />
            ) : (
              <ul className="admin-create-order__cart-list">
                {cartItems.map((line) => (
                  <li key={line.lineKey} className="admin-create-order__cart-item">
                    <div className="admin-create-order__cart-top">
                      <strong>
                        {line.name}
                        {line.sizeLabel ? ` (Size ${line.sizeLabel})` : ''}
                      </strong>
                      <strong className="tabular-nums">
                        {formatVnd(line.unitPriceVnd * line.quantity)}
                      </strong>
                    </div>
                    <div className="admin-create-order__cart-controls">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            setCartItems((prev) =>
                              updateCartItemQuantity(prev, line.lineKey, line.quantity - 1),
                            )
                          }
                        >
                          −
                        </button>
                        <span className="qty-value">{line.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={line.quantity >= 20}
                          onClick={() =>
                            setCartItems((prev) =>
                              updateCartItemQuantity(prev, line.lineKey, line.quantity + 1),
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="app-btn app-btn--danger"
                        onClick={() => setCartItems((prev) => removeCartItem(prev, line.lineKey))}
                      >
                        Xóa
                      </button>
                    </div>
                    <input
                      type="text"
                      className="admin-create-order__input"
                      placeholder="Ghi chú (nếu có)..."
                      value={line.note}
                      maxLength={300}
                      onChange={(e) =>
                        setCartItems((prev) =>
                          updateCartItemNote(prev, line.lineKey, e.target.value),
                        )
                      }
                    />
                  </li>
                ))}
              </ul>
            )}

            <div className="admin-create-order__total">
              <span>Tổng cộng</span>
              <strong className="tabular-nums">{formatVnd(summary.subtotalVnd)}</strong>
            </div>

            <button
              type="button"
              className="app-btn app-btn--primary"
              disabled={cartItems.length === 0 || submitting}
              onClick={() => void handleSubmitOrder()}
            >
              {submitting ? 'Đang tạo đơn...' : 'Tạo đơn cho bàn'}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
