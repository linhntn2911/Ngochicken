# Implementation Plan: Báo cáo Doanh thu & Thống kê Bán hàng

**Branch**: `010-sales-dashboard-reports` | **Date**: 2026-12-05 | **Spec**: [spec.md](file:///D:/ngochicken/specs/010-sales-dashboard-reports/spec.md)
**Input**: Feature specification from `/specs/010-sales-dashboard-reports/spec.md`

## Summary

Xây dựng trang **Báo cáo doanh thu & thống kê bán hàng** (`/admin/reports`) dành riêng cho Quản trị viên. Tách biệt hoàn toàn logic tổng hợp thuần túy (`sales-report.ts`) ở tầng domain của `src/features/reports/` với tầng dữ liệu (`AdminOrderRepository.subscribeRecentOrders` / `fetchMoreOrders` hoặc truy vấn `orders`) và tầng trình bày (`AdminReportsPage.tsx` + `AdminReportsPage.css`). Chỉ các đơn `completed` trong khoảng thời gian đã chọn (theo múi giờ `UTC+7` Việt Nam) mới được tính vào tổng doanh thu, số đơn hoàn tất, giá trị trung bình, doanh thu theo ngày và top món bán chạy.

## Technical Context

**Language/Version**: TypeScript 5.x, React 19, Vite 6
**Primary Dependencies**: `react-router-dom`, `firebase` (Firestore v11), `lucide-react` (nếu cần), CSS thuần theo design tokens
**Storage**: Cloud Firestore (`orders` collection)
**Testing**: Vitest + React Testing Library (`npm run verify`)
**Target Platform**: Responsive Web App (mobile `360px+` & tablet/desktop)
**Project Type**: Web application (feature-based Clean Architecture)
**Constraints**: Tuân thủ Constitution v2.0.0 — không dùng Cloud Functions trả phí, chỉ admin đang hoạt động (`RequireAdminGuard`) mới truy cập được `/admin/reports`, UI 100% tiếng Việt.

## Constitution Check

- **I. Web-First, Table-Ordering Scope**: Đạt — chỉ phục vụ báo cáo nội bộ web cho admin.
- **II. Clear Separation of UI, State, and Data Access**: Đạt — tách `src/features/reports/domain/sales-report.ts` (pure functions), dữ liệu qua `AdminOrderRepository`, UI tại `AdminReportsPage.tsx`.
- **III. Firebase as the Single Backend Source of Truth**: Đạt — đọc trực tiếp từ `orders` trên Firestore; `firestore.rules` chỉ cho phép `isActiveAdmin()` đọc toàn bộ `orders`.
- **IV. Testable Order Lifecycle and Realtime Consistency**: Đạt — chỉ tổng hợp đơn `completed`, loại trừ `new`, `confirmed`, `preparing`, `ready`, `rejected`; kiểm thử unit + component đầy đủ.
- **V. Simple, Vietnamese, Accessible Experience**: Đạt — giao diện tiếng Việt rõ ràng, responsive trên màn hình nhỏ, có trạng thái loading/empty/error.

## Project Structure

### Documentation (this feature)

```text
specs/010-sales-dashboard-reports/
├── spec.md
├── plan.md
├── data-model.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── core/i18n/vi.ts                                         # Bổ sung chuỗi tiếng Việt cho Báo cáo
├── app/router.tsx                                          # Thêm route /admin/reports
├── app/routes/AdminLayout.tsx                              # Thêm tab điều hướng "Báo cáo"
└── features/reports/
    ├── domain/
    │   └── sales-report.ts                                 # Pure aggregation, VN timezone bounds, top items, daily breakdown
    └── presentation/
        └── pages/
            ├── AdminReportsPage.tsx                        # Trang báo cáo + bộ lọc + KPI + Top món + Doanh thu theo ngày
            └── AdminReportsPage.css                        # Style responsive cho mobile & desktop

tests/
├── unit/
│   └── sales-report.test.ts                                # Unit tests cho phép tính doanh thu, loại trừ rejected, boundary ngày VN
└── component/
    └── admin-reports-page.test.tsx                         # Component tests cho bộ lọc ngày, KPI, Top món, trạng thái rỗng
```

## Complexity Tracking

Không có vi phạm Constitution. Sử dụng truy vấn realtime `subscribeRecentOrders(limit = 500)` kết hợp `fetchMoreOrders` khi cần (hoặc đọc `orders` sẵn có) giúp tránh thêm composite index phức tạp và hoạt động tức thì trên cả Firebase Emulator lẫn Production.
