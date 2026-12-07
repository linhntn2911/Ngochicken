import { signInAnonymously } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { getFirebaseClients } from '../../../../core/firebase/client';
import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { CartDrawer } from '../../../cart/presentation/CartDrawer';
import { useCustomerCart } from '../../../cart/presentation/useCustomerCart';
import type {
  CustomerOrderTrackingRepository,
  OrderRepository,
} from '../../../orders/domain/order-repository';
import { CustomerOrderTrackingView } from '../../../orders/presentation/CustomerOrderTrackingView';
import { OrderConfirmationView } from '../../../orders/presentation/OrderConfirmationView';
import { usePlaceOrder } from '../../../orders/presentation/usePlaceOrder';
import type { DiningTable } from '../../../tables/domain/table-layout';
import {
  formatVnd,
  MENU_PLACEHOLDER_IMAGE,
  type DrinkSizeLabel,
} from '../../domain/menu-entities';
import type { MenuRepository } from '../../domain/menu-repository';
import { usePublicMenu } from '../usePublicMenu';
import './CustomerMenuPage.css';

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface CustomerMenuPageProps {
  table: DiningTable;
  repository?: MenuRepository;
  orderRepository?: OrderRepository;
  trackingRepository?: CustomerOrderTrackingRepository;
}

export default function CustomerMenuPage({
  table,
  repository,
  orderRepository,
  trackingRepository,
}: CustomerMenuPageProps) {
  const { categories, items, loading, error } = usePublicMenu(repository);
  const { cartState, addItem, updateQuantity, updateNote, removeItem, clearCart } = useCustomerCart(
    table.id,
    items,
  );
  const {
    submitting,
    submitError,
    confirmedOrder,
    placeOrder,
    clearConfirmation,
    clearError,
  } = usePlaceOrder(orderRepository);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, DrinkSizeLabel>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const { auth } = getFirebaseClients();
      if (!auth.currentUser) {
        void signInAnonymously(auth).catch(() => {});
      }
    } catch {
      // ignore in unit/component test environments without Firebase init
    }
  }, []);

  if (loading) return <AppLoading label={vi.states.loadingDefault} />;
  if (error) return <AppError error={error} />;
  if (trackingOpen) {
    return (
      <CustomerOrderTrackingView
        initialOrderId={trackingOrderId}
        repository={trackingRepository}
        onBackToMenu={() => setTrackingOpen(false)}
      />
    );
  }
  if (confirmedOrder) {
    return (
      <OrderConfirmationView
        order={confirmedOrder}
        onTrackOrder={() => {
          setTrackingOrderId(confirmedOrder.id);
          clearConfirmation();
          setTrackingOpen(true);
        }}
        onOrderMore={() => {
          clearConfirmation();
        }}
      />
    );
  }

  const normalizedQuery = normalizeSearch(searchQuery);
  const visibleItems = items.filter((item) => {
    if (selectedCategoryId !== 'ALL' && item.categoryId !== selectedCategoryId) {
      return false;
    }
    if (!normalizedQuery) return true;
    return normalizeSearch(`${item.name} ${item.description}`).includes(normalizedQuery);
  });

  return (
    <div className="customer-menu">
      <div className="customer-search-row">
        <label htmlFor="customer-menu-search" className="skip-link">
          {vi.customerMenu.searchPlaceholder}
        </label>
        <input
          id="customer-menu-search"
          type="search"
          className="customer-search-input"
          placeholder={vi.customerMenu.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery ? (
          <button
            type="button"
            className="app-btn app-btn--secondary"
            onClick={() => setSearchQuery('')}
          >
            {vi.customerMenu.clearSearch}
          </button>
        ) : null}
      </div>

      <div className="customer-cat-strip" role="tablist" aria-label="Danh mục thực đơn">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategoryId === 'ALL'}
          className={`customer-cat-chip${
            selectedCategoryId === 'ALL' ? ' customer-cat-chip--active' : ''
          }`}
          onClick={() => setSelectedCategoryId('ALL')}
        >
          {vi.customerMenu.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === cat.id}
            className={`customer-cat-chip${
              selectedCategoryId === cat.id ? ' customer-cat-chip--active' : ''
            }`}
            onClick={() => setSelectedCategoryId(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <AppEmpty
          title={vi.customerMenu.emptyCatalogTitle}
          description={vi.customerMenu.emptyCatalogDescription}
        />
      ) : visibleItems.length === 0 ? (
        <AppEmpty
          title={vi.customerMenu.noMatchTitle}
          description={vi.customerMenu.noMatchDescription}
        />
      ) : (
        <div className="customer-item-list">
          {visibleItems.map((item) => {
            const hasVariants = Boolean(item.variants && item.variants.length > 0);
            const activeSize: DrinkSizeLabel | undefined = hasVariants
              ? (selectedSizes[item.id] ?? item.variants?.[0]?.label)
              : undefined;
            const activePrice =
              activeSize && item.variants
                ? (item.variants.find((v) => v.label === activeSize)?.priceVnd ?? item.priceVnd)
                : item.priceVnd;

            return (
              <article
                key={item.id}
                className={`customer-item-card${
                  !item.isAvailable ? ' customer-item-card--soldout' : ''
                }`}
              >
                <img
                  src={item.imageUrl || MENU_PLACEHOLDER_IMAGE}
                  alt={item.name}
                  className="customer-item-thumb"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.src = MENU_PLACEHOLDER_IMAGE;
                  }}
                />

                <div className="customer-item-body">
                  <h2 className="customer-item-title">{item.name}</h2>
                  {item.description ? (
                    <p className="customer-item-desc">{item.description}</p>
                  ) : null}
                  <div className="customer-item-price">{formatVnd(activePrice)}</div>

                  {hasVariants && item.variants ? (
                    <div className="customer-size-row" role="group" aria-label={`Chọn cỡ ${item.name}`}>
                      {item.variants.map((variant) => (
                        <button
                          key={variant.label}
                          type="button"
                          className={`size-pill-btn${
                            activeSize === variant.label ? ' size-pill-btn--active' : ''
                          }`}
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [item.id]: variant.label }))
                          }
                        >
                          Size {variant.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                {item.isAvailable ? (
                  <button
                    type="button"
                    className="customer-add-btn"
                    aria-label={`Thêm ${item.name}`}
                    onClick={() => addItem(item, { sizeLabel: activeSize })}
                  >
                    {vi.customerMenu.addToCart}
                  </button>
                ) : (
                  <span className="soldout-badge">{vi.customerMenu.soldOutBadge}</span>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="sticky-cart-bar">
        <div className="sticky-cart-bar__meta">
          <span>{cartState.totalQuantity} món</span>
          <span>{formatVnd(cartState.subtotalVnd)}</span>
        </div>
        <div className="sticky-cart-bar__actions">
          <button
            type="button"
            className="sticky-cart-bar__btn sticky-cart-bar__btn--ghost"
            onClick={() => {
              setTrackingOrderId(null);
              setTrackingOpen(true);
            }}
          >
            {vi.orders.tracking.myOrdersButton}
          </button>
          <button
            type="button"
            className="sticky-cart-bar__btn"
            onClick={() => setCartOpen(true)}
          >
            {vi.customerMenu.viewCartButton}
          </button>
        </div>
      </div>

      <CartDrawer
        open={cartOpen}
        tableName={table.name}
        cartState={cartState}
        submitting={submitting}
        submitError={submitError}
        onClose={() => {
          clearError();
          setCartOpen(false);
        }}
        onUpdateQuantity={updateQuantity}
        onUpdateNote={updateNote}
        onRemoveItem={removeItem}
        onSubmitOrder={() => {
          void placeOrder({
            tableId: table.id,
            qrToken: table.qrToken,
            items: cartState.items,
            resolvedSnapshot: {
              table,
              categories,
              menuItems: items,
            },
            onSuccess: () => {
              clearCart();
              setCartOpen(false);
            },
          });
        }}
      />
    </div>
  );
}
