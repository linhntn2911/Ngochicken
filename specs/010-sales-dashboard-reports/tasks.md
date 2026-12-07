---

description: "Task list for Sales Dashboard and Reports (010-sales-dashboard-reports)"
---

# Tasks: Báo cáo Doanh thu & Thống kê Bán hàng

**Input**: Design documents from `/specs/010-sales-dashboard-reports/`
**Prerequisites**: `plan.md`, `spec.md`, `data-model.md`

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Tạo cấu trúc thư mục `src/features/reports/domain/` và `src/features/reports/presentation/pages/`
- [ ] T002 [P] Bổ sung chuỗi nhãn tiếng Việt cho mục Báo cáo (`vi.reports`) trong `src/core/i18n/vi.ts`

---

## Phase 2: Foundational (Domain Aggregation & Routing)

- [ ] T003 Tạo các kiểu dữ liệu (`ReportPeriodPreset`, `ReportDateRange`, `DailySalesPoint`, `TopSellingItem`, `SalesReportSummary`) và hàm chuẩn hóa ngày giờ Việt Nam (`UTC+7`) trong `src/features/reports/domain/sales-report.ts`
- [ ] T004 [P] Đăng ký route `/admin/reports` được bảo vệ bởi `RequireAdminGuard` trong `src/app/router.tsx` và thêm mục điều hướng **Báo cáo** trong `src/app/routes/AdminLayout.tsx`

---

## Phase 3: User Story 1 - Tổng quan doanh thu & đơn hoàn tất theo kỳ (Priority: P1) 🎯 MVP

**Goal**: Chỉ tính đơn `completed` trong khoảng thời gian đã chọn (`Hôm nay`, `7 ngày qua`, `Tháng này`, `Tùy chọn`) theo giờ VN; hiển thị KPI và trạng thái rỗng.

**Independent Test**: Unit test hàm `buildSalesReportSummary` trong `tests/unit/sales-report.test.ts` và component test trang `AdminReportsPage` trong `tests/component/admin-reports-page.test.tsx`.

- [ ] T005 [P] [US1] Cài đặt hàm `getReportRangeForPreset` và `buildSalesReportSummary` (chỉ tính `status === 'completed'`, loại trừ `rejected` / đơn đang mở) trong `src/features/reports/domain/sales-report.ts`
- [ ] T006 [US1] Xây dựng trang `AdminReportsPage.tsx` và `AdminReportsPage.css` với bộ lọc preset/khoảng ngày, thẻ tóm tắt trạng thái đơn và thẻ KPI doanh thu, số đơn hoàn tất, giá trị trung bình/đơn tại `src/features/reports/presentation/pages/AdminReportsPage.tsx`
- [ ] T007 [P] [US1] Viết unit test kiểm tra lọc ngày VN, loại trừ đơn `rejected`/`new`, và trạng thái rỗng tại `tests/unit/sales-report.test.ts`

---

## Phase 4: User Story 2 - Top món bán chạy (Priority: P2)

**Goal**: Tổng hợp số lượng bán và doanh thu từng món từ `items` snapshot của các đơn `completed` trong kỳ.

**Independent Test**: Kiểm tra bảng Top món bán chạy trên `AdminReportsPage` và unit test gộp món trùng tên+size.

- [ ] T008 [US2] Bổ sung bảng xếp hạng **Top món bán chạy** (tên món, size, số lượng, doanh thu, thanh tỷ lệ) và trạng thái rỗng khi chưa có món nào trong `src/features/reports/presentation/pages/AdminReportsPage.tsx`

---

## Phase 5: User Story 3 - Doanh thu theo ngày & Responsive / Bảo mật (Priority: P3)

**Goal**: Hiển thị biểu đồ thanh / bảng doanh thu từng ngày và đảm bảo responsive trên mobile `360px` cũng như chặn truy cập ngoài admin.

**Independent Test**: Component test trong `tests/component/admin-reports-page.test.tsx` kiểm tra lọc ngày, bảng top món, doanh thu theo ngày và trạng thái rỗng.

- [ ] T009 [US3] Hiển thị mục **Doanh thu theo ngày** (thanh tiến độ tỷ lệ + số đơn + tổng tiền) trong `src/features/reports/presentation/pages/AdminReportsPage.tsx` và responsive CSS trong `src/features/reports/presentation/pages/AdminReportsPage.css`
- [ ] T010 [P] [US3] Viết component test đầy đủ cho bộ lọc, KPI, Top món, Doanh thu theo ngày và trạng thái rỗng trong `tests/component/admin-reports-page.test.tsx`

---

## Phase 6: Polish & Verification

- [ ] T011 Chạy `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`) và đảm bảo 0 lỗi, 100% test pass.
