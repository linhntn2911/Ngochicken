import { useState, type ChangeEvent, type FormEvent } from 'react';
import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { useAuthSession } from '../../../auth/presentation/useAuthSession';
import { mapMenuError } from '../../data/menu-mapper';
import {
  formatVnd,
  MENU_PLACEHOLDER_IMAGE,
  type CategoryFormInput,
  type MenuCategory,
  type MenuItem,
  type MenuItemFormInput,
} from '../../domain/menu-entities';
import type { MenuRepository } from '../../domain/menu-repository';
import { useAdminMenu } from '../useAdminMenu';
import './AdminMenuPage.css';

const ITEMS_PER_PAGE = 8;

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface AdminMenuPageProps {
  repository?: MenuRepository;
}

export default function AdminMenuPage({ repository }: AdminMenuPageProps) {
  const { state: authState } = useAuthSession();
  const actorUid = authState.status === 'authenticated' ? authState.profile.uid : '';
  const {
    categories,
    items,
    loading,
    error,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    deleteCategory,
    createMenuItem,
    updateMenuItem,
    toggleItemVisibility,
    toggleItemAvailability,
    deleteMenuItem,
    uploadItemImage,
  } = useAdminMenu(actorUid, repository);

  const [activeTab, setActiveTab] = useState<'items' | 'categories'>('items');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [catFormMode, setCatFormMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catInput, setCatInput] = useState<CategoryFormInput>({ name: '', sortOrder: 1 });
  const [catError, setCatError] = useState<string | null>(null);

  const [itemFormMode, setItemFormMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [hasSizes, setHasSizes] = useState(false);
  const [priceM, setPriceM] = useState(25000);
  const [priceL, setPriceL] = useState(30000);
  const [itemInput, setItemInput] = useState<MenuItemFormInput>({
    categoryId: '',
    name: '',
    description: '',
    priceVnd: 30000,
    sortOrder: 1,
    imageUrl: '',
  });
  const [itemError, setItemError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  if (loading) return <AppLoading />;
  if (error) return <AppError error={error} />;

  const normalizedQuery = normalizeSearchText(searchQuery);
  const filteredItems = items.filter((item) => {
    if (selectedCategoryId !== 'ALL' && item.categoryId !== selectedCategoryId) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = normalizeSearchText(`${item.name} ${item.description}`);
    return haystack.includes(normalizedQuery);
  });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredItems.slice(pageStart, pageStart + ITEMS_PER_PAGE);

  function openCreateCategory() {
    setCatFormMode('create');
    setEditingCategoryId(null);
    setCatError(null);
    setCatInput({ name: '', sortOrder: categories.length + 1 });
  }

  function openEditCategory(cat: MenuCategory) {
    setCatFormMode('edit');
    setEditingCategoryId(cat.id);
    setCatError(null);
    setCatInput({ name: cat.name, sortOrder: cat.sortOrder });
  }

  async function handleCategorySubmit(e: FormEvent) {
    e.preventDefault();
    setCatError(null);
    setBusy(true);
    try {
      if (catFormMode === 'create') {
        await createCategory(catInput);
      } else if (catFormMode === 'edit' && editingCategoryId) {
        await updateCategory(editingCategoryId, catInput);
      }
      setCatFormMode('closed');
    } catch (err) {
      setCatError(mapMenuError(err).userMessage);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteCategory(categoryId: string) {
    setCatError(null);
    setBusy(true);
    try {
      await deleteCategory(categoryId);
      if (selectedCategoryId === categoryId) {
        setSelectedCategoryId('ALL');
      }
    } catch (err) {
      setCatError(mapMenuError(err).userMessage);
    } finally {
      setBusy(false);
    }
  }

  function openCreateItem() {
    const defaultCat =
      selectedCategoryId !== 'ALL' ? selectedCategoryId : (categories[0]?.id ?? '');
    setItemFormMode('create');
    setEditingItemId(null);
    setItemError(null);
    setHasSizes(false);
    setPriceM(25000);
    setPriceL(30000);
    setItemInput({
      categoryId: defaultCat,
      name: '',
      description: '',
      priceVnd: 30000,
      sortOrder: filteredItems.length + 1,
      imageUrl: '',
    });
  }

  function openEditItem(item: MenuItem) {
    const hasMl = Array.isArray(item.variants) && item.variants.length > 0;
    const mVar = item.variants?.find((v) => v.label === 'M');
    const lVar = item.variants?.find((v) => v.label === 'L');
    setItemFormMode('edit');
    setEditingItemId(item.id);
    setItemError(null);
    setHasSizes(hasMl);
    setPriceM(mVar?.priceVnd ?? item.priceVnd);
    setPriceL(lVar?.priceVnd ?? item.priceVnd + 5000);
    setItemInput({
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      priceVnd: item.priceVnd,
      sortOrder: item.sortOrder,
      imageUrl: item.imageUrl,
    });
  }

  async function handleImageSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setItemError(null);
    setUploadingImage(true);
    try {
      const targetId = editingItemId ?? `draft-${Date.now()}`;
      const url = await uploadItemImage(targetId, file);
      setItemInput((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setItemError(mapMenuError(err).userMessage);
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleItemSubmit(e: FormEvent) {
    e.preventDefault();
    setItemError(null);
    setBusy(true);
    try {
      const payload: MenuItemFormInput = {
        ...itemInput,
        priceVnd: hasSizes ? priceM : itemInput.priceVnd,
        variants: hasSizes
          ? [
              { label: 'M', priceVnd: priceM },
              { label: 'L', priceVnd: priceL },
            ]
          : undefined,
      };
      if (itemFormMode === 'create') {
        await createMenuItem(payload);
      } else if (itemFormMode === 'edit' && editingItemId) {
        await updateMenuItem(editingItemId, payload);
      }
      setItemFormMode('closed');
    } catch (err) {
      setItemError(mapMenuError(err).userMessage);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="admin-menu-title">
      <div className="menu-admin-header">
        <div>
          <h1 id="admin-menu-title" className="foundation-heading">
            {vi.menu.pageTitle}
          </h1>
          <p className="foundation-lead">
            {categories.length} danh mục · {items.length} món
          </p>
        </div>

        <div className="qr-actions">
          {activeTab === 'categories' ? (
            <button type="button" className="app-btn app-btn--primary" onClick={openCreateCategory}>
              {vi.menu.addCategoryButton}
            </button>
          ) : (
            <button
              type="button"
              className="app-btn app-btn--primary"
              disabled={categories.length === 0}
              onClick={openCreateItem}
            >
              {vi.menu.addItemButton}
            </button>
          )}
        </div>
      </div>

      <div className="menu-tabs" role="tablist" aria-label="Phân khu quản lý thực đơn">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'items'}
          className={`menu-tab-btn${activeTab === 'items' ? ' menu-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          Món ăn &amp; Đồ uống ({items.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'categories'}
          className={`menu-tab-btn${activeTab === 'categories' ? ' menu-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          Danh mục ({categories.length})
        </button>
      </div>

      {activeTab === 'categories' ? (
        <section className="menu-panel" aria-label={vi.menu.categoriesTitle}>
          <div className="menu-panel__head">
            <h2 className="app-state-title">{vi.menu.categoriesTitle}</h2>
          </div>

          {catFormMode !== 'closed' ? (
            <form className="menu-form-box" onSubmit={handleCategorySubmit} noValidate>
              <div className="menu-form-grid">
                <div className="table-form-field">
                  <label htmlFor="cat-name" className="table-form-label">
                    Tên danh mục
                  </label>
                  <input
                    id="cat-name"
                    className="table-form-input"
                    value={catInput.name}
                    onChange={(e) => setCatInput((p) => ({ ...p, name: e.target.value }))}
                    disabled={busy}
                  />
                </div>
                <div className="table-form-field">
                  <label htmlFor="cat-order" className="table-form-label">
                    Thứ tự
                  </label>
                  <input
                    id="cat-order"
                    type="number"
                    min={1}
                    className="table-form-input"
                    value={catInput.sortOrder}
                    onChange={(e) =>
                      setCatInput((p) => ({ ...p, sortOrder: Number(e.target.value) }))
                    }
                    disabled={busy}
                  />
                </div>
              </div>
              <div className="app-state-actions">
                <button type="submit" className="app-btn app-btn--primary" disabled={busy}>
                  {vi.menu.saveCategoryButton}
                </button>
                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  onClick={() => setCatFormMode('closed')}
                >
                  Hủy
                </button>
              </div>
            </form>
          ) : null}

          {catError ? (
            <p className="table-form-error" role="alert" style={{ marginBottom: 'var(--space-md)' }}>
              {catError}
            </p>
          ) : null}

          <div className="category-list">
            {categories.map((cat) => (
              <div key={cat.id} className="category-row">
                <div className="category-row__main">
                  <div>
                    <strong>{cat.name}</strong>{' '}
                    <span className="table-tile__code">· Thứ tự {cat.sortOrder}</span>
                  </div>
                  <span className="table-tile__code">
                    {cat.isActive ? 'Đang bật' : 'Đã tắt'}
                  </span>
                </div>
                <div className="category-row__actions">
                  <button
                    type="button"
                    className="menu-mini-btn"
                    onClick={() => openEditCategory(cat)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="menu-mini-btn"
                    onClick={() => void toggleCategoryActive(cat.id, !cat.isActive)}
                  >
                    {cat.isActive ? 'Tắt' : 'Bật'}
                  </button>
                  <button
                    type="button"
                    className="menu-mini-btn menu-mini-btn--danger"
                    onClick={() => void handleDeleteCategory(cat.id)}
                  >
                    {vi.menu.deleteCategoryButton}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="menu-panel" aria-label={vi.menu.itemsTitle}>
          <div className="menu-panel__head">
            <h2 className="app-state-title">{vi.menu.itemsTitle}</h2>
            <span className="table-tile__code">Hiển thị {filteredItems.length} món</span>
          </div>

          <div className="menu-category-chips" role="group" aria-label="Lọc theo danh mục">
            <button
              type="button"
              className={`menu-chip${selectedCategoryId === 'ALL' ? ' menu-chip--active' : ''}`}
              onClick={() => {
                setSelectedCategoryId('ALL');
                setCurrentPage(1);
              }}
            >
              Tất cả ({items.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`menu-chip${selectedCategoryId === cat.id ? ' menu-chip--active' : ''}`}
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setCurrentPage(1);
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="menu-search-bar">
            <label htmlFor="menu-search" className="skip-link">
              Tìm kiếm món ăn hoặc đồ uống
            </label>
            <input
              id="menu-search"
              type="search"
              className="menu-search-input"
              placeholder="Tìm tên món (ví dụ: gà viên, trà sữa, mỳ cay...)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
            {searchQuery ? (
              <button
                type="button"
                className="app-btn app-btn--secondary"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
              >
                Xóa tìm kiếm
              </button>
            ) : null}
          </div>

          {itemFormMode !== 'closed' ? (
            <form className="menu-form-box" onSubmit={handleItemSubmit} noValidate>
              <h3 className="app-state-title">
                {itemFormMode === 'create' ? vi.menu.addItemButton : vi.menu.editItemButton}
              </h3>

              <div className="menu-form-grid">
                <div className="table-form-field">
                  <label htmlFor="item-category" className="table-form-label">
                    Danh mục
                  </label>
                  <select
                    id="item-category"
                    className="table-form-input"
                    value={itemInput.categoryId}
                    onChange={(e) => setItemInput((p) => ({ ...p, categoryId: e.target.value }))}
                    disabled={busy}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="table-form-field">
                  <label htmlFor="item-name" className="table-form-label">
                    Tên món
                  </label>
                  <input
                    id="item-name"
                    className="table-form-input"
                    value={itemInput.name}
                    onChange={(e) => setItemInput((p) => ({ ...p, name: e.target.value }))}
                    disabled={busy}
                  />
                </div>

                <div className="table-form-field">
                  <label htmlFor="item-order" className="table-form-label">
                    Thứ tự
                  </label>
                  <input
                    id="item-order"
                    type="number"
                    min={1}
                    className="table-form-input"
                    value={itemInput.sortOrder}
                    onChange={(e) =>
                      setItemInput((p) => ({ ...p, sortOrder: Number(e.target.value) }))
                    }
                    disabled={busy}
                  />
                </div>

                <div className="table-form-field">
                  <label htmlFor="item-desc" className="table-form-label">
                    Mô tả ngắn
                  </label>
                  <input
                    id="item-desc"
                    className="table-form-input"
                    value={itemInput.description}
                    onChange={(e) => setItemInput((p) => ({ ...p, description: e.target.value }))}
                    disabled={busy}
                  />
                </div>
              </div>

              <div style={{ marginTop: 'var(--space-md)' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={hasSizes}
                    onChange={(e) => setHasSizes(e.target.checked)}
                  />
                  <span>{vi.menu.hasSizesLabel}</span>
                </label>
              </div>

              <div className="menu-form-grid">
                {hasSizes ? (
                  <>
                    <div className="table-form-field">
                      <label htmlFor="item-price-m" className="table-form-label">
                        {vi.menu.priceMLabel}
                      </label>
                      <input
                        id="item-price-m"
                        type="number"
                        className="table-form-input"
                        value={priceM}
                        onChange={(e) => setPriceM(Number(e.target.value))}
                        disabled={busy}
                      />
                    </div>
                    <div className="table-form-field">
                      <label htmlFor="item-price-l" className="table-form-label">
                        {vi.menu.priceLLabel}
                      </label>
                      <input
                        id="item-price-l"
                        type="number"
                        className="table-form-input"
                        value={priceL}
                        onChange={(e) => setPriceL(Number(e.target.value))}
                        disabled={busy}
                      />
                    </div>
                  </>
                ) : (
                  <div className="table-form-field">
                    <label htmlFor="item-price" className="table-form-label">
                      {vi.menu.priceLabel}
                    </label>
                    <input
                      id="item-price"
                      type="number"
                      className="table-form-input"
                      value={itemInput.priceVnd}
                      onChange={(e) =>
                        setItemInput((p) => ({ ...p, priceVnd: Number(e.target.value) }))
                      }
                      disabled={busy}
                    />
                  </div>
                )}

                <div className="table-form-field">
                  <label htmlFor="item-image" className="table-form-label">
                    {vi.menu.imageLabel}
                  </label>
                  <input
                    id="item-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleImageSelected(e)}
                    disabled={busy || uploadingImage}
                  />
                </div>
              </div>

              {itemError ? (
                <p className="table-form-error" role="alert">
                  {itemError}
                </p>
              ) : null}

              <div className="app-state-actions">
                <button
                  type="submit"
                  className="app-btn app-btn--primary"
                  disabled={busy || uploadingImage}
                >
                  {uploadingImage ? 'Đang tải ảnh...' : vi.menu.saveItemButton}
                </button>
                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  onClick={() => setItemFormMode('closed')}
                >
                  Hủy
                </button>
              </div>
            </form>
          ) : null}

          {paginatedItems.length === 0 ? (
            <AppEmpty
              title="Không tìm thấy món phù hợp"
              description="Thử đổi từ khóa tìm kiếm hoặc bấm Thêm món mới."
            />
          ) : (
            <>
              <div className="menu-item-list">
                {paginatedItems.map((item) => {
                const priceDisplay =
                  item.variants && item.variants.length > 0
                    ? item.variants.map((v) => `${v.label}: ${formatVnd(v.priceVnd)}`).join(' · ')
                    : formatVnd(item.priceVnd);

                return (
                  <article key={item.id} className="menu-item-card">
                    <div className="menu-item-card__left">
                      <img
                        src={item.imageUrl || MENU_PLACEHOLDER_IMAGE}
                        alt={item.name}
                        className="menu-item-thumb"
                        onError={(e) => {
                          e.currentTarget.src = MENU_PLACEHOLDER_IMAGE;
                        }}
                      />
                      <div>
                        <h3 className="menu-item-name">{item.name}</h3>
                        <div className="menu-item-price">{priceDisplay}</div>
                        <div className="table-tile__code">
                          {item.isAvailable ? vi.menu.availableLabel : vi.menu.unavailableLabel} ·{' '}
                          {item.isVisible ? vi.menu.visibleLabel : vi.menu.hiddenLabel}
                        </div>
                      </div>
                    </div>

                    <div className="menu-item-actions">
                      <button
                        type="button"
                        className="menu-mini-btn"
                        onClick={() => openEditItem(item)}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        className="menu-mini-btn"
                        onClick={() => void toggleItemAvailability(item.id, !item.isAvailable)}
                      >
                        {item.isAvailable ? 'Đặt tạm hết' : 'Mở còn món'}
                      </button>
                      <button
                        type="button"
                        className="menu-mini-btn"
                        onClick={() => void toggleItemVisibility(item.id, !item.isVisible)}
                      >
                        {item.isVisible ? 'Ẩn món' : 'Hiện món'}
                      </button>
                      <button
                        type="button"
                        className="menu-mini-btn menu-mini-btn--danger"
                        onClick={() => void deleteMenuItem(item.id)}
                      >
                        {vi.menu.deleteItemButton}
                      </button>
                    </div>
                  </article>
                );
              })}
              </div>

              {totalPages > 1 ? (
                <nav className="menu-pagination" aria-label="Phân trang thực đơn">
                  <span className="table-tile__code">
                    Trang {safePage} / {totalPages} · Tổng {filteredItems.length} món
                  </span>
                  <div className="menu-pagination__controls">
                    <button
                      type="button"
                      className="menu-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Trước
                    </button>
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`menu-page-btn${
                          pageNum === safePage ? ' menu-page-btn--active' : ''
                        }`}
                        aria-current={pageNum === safePage ? 'page' : undefined}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="menu-page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Sau
                    </button>
                  </div>
                </nav>
              ) : null}
            </>
          )}
        </section>
      )}
    </section>
  );
}
