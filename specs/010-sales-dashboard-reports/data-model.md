# Data Model: Báo cáo Doanh thu & Thống kê Bán hàng

## Domain Types (`src/features/reports/domain/sales-report.ts`)

### `ReportPeriodPreset`
- `'today' | '7d' | 'month' | 'custom'`

### `ReportDateRange`
- `fromDate: string` (`YYYY-MM-DD`, theo múi giờ Việt Nam `UTC+7`)
- `toDate: string` (`YYYY-MM-DD`, theo múi giờ Việt Nam `UTC+7`)

### `DailySalesPoint`
- `dateKey: string` (`YYYY-MM-DD`)
- `label: string` (`DD/MM`)
- `completedOrderCount: number`
- `revenueVnd: number`

### `TopSellingItem`
- `key: string` (`${menuItemId}::${sizeLabel ?? 'std'}`)
- `name: string`
- `sizeLabel?: DrinkSizeLabel | null`
- `quantity: number`
- `revenueVnd: number`

### `SalesReportSummary`
- `completedOrderCount: number`
- `completedRevenueVnd: number`
- `averageOrderValueVnd: number`
- `activeOrderCount: number` (số đơn `new | confirmed | preparing | ready` trong tập đơn đã tải)
- `rejectedOrderCount: number` (số đơn `rejected` trong kỳ)
- `dailyBreakdown: DailySalesPoint[]`
- `topItems: TopSellingItem[]`

## Business Rules

1. Chỉ đơn hàng có `status === 'completed'` được tính vào `completedOrderCount`, `completedRevenueVnd`, `averageOrderValueVnd`, `dailyBreakdown` và `topItems`.
2. Mốc thời gian của đơn `completed` ưu tiên `order.completedAt`, dự phòng `order.updatedAt` hoặc `order.createdAt`.
3. Ranh giới ngày được quy đổi theo múi giờ Việt Nam (`UTC+7`): từ `00:00:00.000+07:00` của `fromDate` đến `23:59:59.999+07:00` của `toDate`.
4. Nếu `completedOrderCount === 0`, `completedRevenueVnd = 0`, `averageOrderValueVnd = 0`, `dailyBreakdown = []`, `topItems = []`.
