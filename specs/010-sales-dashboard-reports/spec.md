# Feature Specification: Báo cáo Doanh thu & Thống kê Bán hàng

**Feature Branch**: `010-sales-dashboard-reports`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Feature Brief 12: Sales Dashboard and Reports — Give admin accurate operational totals and item rankings based only on completed orders."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Xem tổng quan doanh thu và đơn hoàn tất theo khoảng thời gian (Priority: P1)

Quản trị viên mở trang **Báo cáo** (`/admin/reports`) để xem nhanh tổng quan tình hình đơn hàng gần đây (số đơn đang mở, đơn hoàn tất, đơn đã từ chối) và các chỉ số kinh doanh cốt lõi (tổng doanh thu, số đơn hoàn tất, giá trị trung bình mỗi đơn) theo bộ lọc **Hôm nay**, **7 ngày qua**, **Tháng này**, hoặc **Tùy chọn khoảng ngày** theo đúng múi giờ Việt Nam (`Asia/Ho_Chi_Minh`, UTC+7).

**Why this priority**: Đây là nhu cầu cốt lõi giúp chủ quán nắm ngay doanh thu thực tế của quán mà không bị lẫn các đơn đang chờ hay đơn đã hủy/từ chối.

**Independent Test**: Có thể kiểm thử độc lập bằng cách cung cấp danh sách đơn gồm đủ trạng thái (`new`, `confirmed`, `preparing`, `ready`, `completed`, `rejected`) và kiểm tra các thẻ KPI chỉ cộng dồn từ các đơn `completed` nằm trong khoảng ngày đã chọn.

**Acceptance Scenarios**:

1. **Given** hệ thống có 3 đơn `completed` (tổng 300.000đ), 1 đơn `new` (50.000đ) và 1 đơn `rejected` (80.000đ) trong ngày hôm nay, **When** quản trị viên mở trang `/admin/reports` ở chế độ **Hôm nay**, **Then** hệ thống hiển thị Tổng doanh thu = `300.000đ`, Số đơn hoàn tất = `3`, Giá trị trung bình/đơn = `100.000đ`, và phần tóm tắt trạng thái gần đây hiển thị đúng số lượng đơn đang xử lý / hoàn tất / từ chối.
2. **Given** quản trị viên chọn bộ lọc **Tùy chọn ngày** từ `2026-12-01` đến `2026-12-05`, **When** dữ liệu được tổng hợp, **Then** chỉ các đơn `completed` có mốc thời gian hoàn tất (hoặc tạo đơn nếu thiếu `completedAt`) nằm trong `[2026-12-01 00:00:00+07:00 .. 2026-12-05 23:59:59.999+07:00]` được tính vào doanh thu.
3. **Given** khoảng thời gian được chọn không có đơn `completed` nào, **When** trang hiển thị kết quả, **Then** hệ thống hiển thị doanh thu `0đ`, số đơn `0`, giá trị trung bình `0đ` và trạng thái rỗng rõ ràng bằng tiếng Việt thay vì báo lỗi.

---

### User Story 2 - Xếp hạng món bán chạy và doanh thu theo từng món (Priority: P2)

Quản trị viên xem danh sách **Top món bán chạy** trong kỳ đã chọn (tổng hợp số lượng bán và tổng tiền theo từng món từ snapshot `items` của các đơn `completed`) để biết món nào bán tốt, món nào cần chuẩn bị nguyên liệu nhiều hơn.

**Why this priority**: Giúp chủ quán theo dõi hiệu quả thực đơn và chuẩn bị nguyên liệu chính xác theo nhu cầu thực tế.

**Independent Test**: Có thể kiểm thử độc lập với tập đơn `completed` có nhiều món lặp lại (gộp hoặc tách rõ theo tên món + size) và xác minh thứ tự sắp xếp giảm dần theo số lượng bán (nếu bằng nhau thì theo doanh thu giảm dần).

**Acceptance Scenarios**:

1. **Given** có 2 đơn `completed` đều có `Trà chanh (Size L)` (2 ly và 3 ly) và 1 đơn `rejected` có 10 ly `Trà chanh (Size L)`, **When** xem bảng Top món bán chạy, **Then** `Trà chanh (Size L)` hiển thị số lượng `5` và không tính 10 ly của đơn `rejected`.
2. **Given** không có đơn `completed` nào trong kỳ, **When** xem mục Top món bán chạy, **Then** hiển thị thông báo rỗng thân thiện bằng tiếng Việt (`Chưa có món bán hoàn tất trong khoảng thời gian này`).

---

### User Story 3 - Phân tích doanh thu theo ngày và bảo vệ quyền truy cập (Priority: P3)

Quản trị viên xem bảng/biểu đồ doanh thu từng ngày trong khoảng thời gian đã chọn trên cả điện thoại lẫn máy tính bảng/desktop; đồng thời người dùng không phải quản trị viên đang hoạt động không thể truy cập route `/admin/reports` hay đọc dữ liệu báo cáo.

**Why this priority**: Giúp theo dõi xu hướng tăng/giảm theo ngày và đảm bảo an toàn dữ liệu kinh doanh theo Constitution.

**Independent Test**: Kiểm thử responsive layout (bảng/thanh tiến độ trực quan) với nhiều ngày có và không có đơn, và kiểm thử `RequireAdminGuard` chặn người dùng chưa đăng nhập hoặc tài khoản bị khóa khi vào `/admin/reports`.

**Acceptance Scenarios**:

1. **Given** quản trị viên chọn khoảng **7 ngày qua**, **When** xem mục **Doanh thu theo ngày**, **Then** danh sách hiển thị đầy đủ các ngày có phát sinh doanh thu (số đơn hoàn tất + tổng tiền + thanh tỷ lệ trực quan) và responsive trên màn hình nhỏ.
2. **Given** khách hàng ẩn danh hoặc tài khoản chưa đăng nhập truy cập `/admin/reports`, **When** router kiểm tra quyền, **Then** hệ thống chuyển hướng về `/staff/login` và không hiển thị dữ liệu báo cáo.

---

### Edge Cases

- Khoảng ngày tùy chọn có `fromDate > toDate`: hệ thống tự chuẩn hóa (hoặc hiển thị thông báo tiếng Việt yêu cầu chọn ngày kết thúc lớn hơn hoặc bằng ngày bắt đầu) thay vì crash.
- Đơn `completed` thiếu trường `completedAt`: dùng `updatedAt` hoặc `createdAt` làm mốc thời gian dự phòng để không làm sai lệch doanh thu.
- Đơn hàng đã được admin chỉnh sửa món trước khi hoàn tất (`adjustAdminOrderItems`): báo cáo luôn đọc từ `items` và `totalAmountVnd` hiện tại của đơn `completed` để khớp tuyệt đối với số tiền thực thu.
- Dữ liệu Firestore đang tải hoặc lỗi mạng: hiển thị `AppLoading` hoặc `AppError` tiếng Việt có nút thử lại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cung cấp trang `/admin/reports` được bảo vệ bởi `RequireAdminGuard` và gắn liên kết điều hướng **Báo cáo** trên thanh điều hướng quản trị (`AdminLayout`).
- **FR-002**: Hệ thống MUST chỉ tính các đơn có `status === 'completed'` vào tổng doanh thu, số đơn hoàn tất, giá trị trung bình đơn, doanh thu theo ngày và top món bán chạy; mọi đơn `new`, `confirmed`, `preparing`, `ready`, `rejected` MUST bị loại khỏi doanh thu.
- **FR-003**: Hệ thống MUST hỗ trợ lọc báo cáo theo các mốc nhanh (**Hôm nay**, **7 ngày qua**, **Tháng này**) và **Khoảng ngày tùy chọn** (`Từ ngày` – `Đến ngày`) theo múi giờ Việt Nam (`UTC+7` / `Asia/Ho_Chi_Minh`).
- **FR-004**: Hệ thống MUST hiển thị phần tóm tắt số lượng đơn gần đây theo trạng thái (Đang xử lý, Hoàn tất, Đã từ chối) để admin nắm tình hình vận hành chung.
- **FR-005**: Hệ thống MUST tổng hợp bảng/biểu đồ **Top món bán chạy** (tên món, size nếu có, tổng số lượng bán, tổng doanh thu, tỷ trọng) sắp xếp giảm dần theo số lượng bán.
- **FR-006**: Hệ thống MUST hiển thị trạng thái rỗng (`AppEmpty`) hoặc giá trị `0` rõ ràng khi kỳ lọc không có đơn hoàn tất, tuyệt đối không báo lỗi.
- **FR-007**: Hệ thống MUST tách biệt logic tính toán thuần túy (pure domain aggregation) khỏi tầng truy vấn Firestore và giao diện React để dễ kiểm thử đơn vị.

### Key Entities *(include if feature involves data)*

- **ReportPeriodPreset**: `'today' | '7d' | 'month' | 'custom'` kèm `fromDate` và `toDate` (`YYYY-MM-DD` theo giờ VN).
- **SalesReportSummary**: Tổng doanh thu (`completedRevenueVnd`), số đơn hoàn tất (`completedOrderCount`), giá trị đơn trung bình (`averageOrderValueVnd`), số đơn đang xử lý (`activeOrderCount`), số đơn đã từ chối (`rejectedOrderCount`), danh sách theo ngày (`dailyBreakdown`), và danh sách món bán chạy (`topItems`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% các phép tính doanh thu và số lượng món bán chạy khớp chính xác với tổng `totalAmountVnd` và `items` của các đơn `completed` trong kỳ (được xác minh bằng unit tests).
- **SC-002**: Đơn `rejected` và đơn chưa `completed` luôn đóng góp `0đ` vào doanh thu và `0` vào số lượng món bán chạy.
- **SC-003**: Quản trị viên xem được đầy đủ báo cáo trên màn hình `360px` (mobile) và `1280px` (desktop) mà không bị tràn ngang.
- **SC-004**: Toàn bộ `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`) đạt 0 lỗi.

## Assumptions

- Quy mô quán nhỏ/vừa nên truy vấn danh sách đơn từ Firestore (`orders` theo `createdAt desc` với giới hạn đủ lớn cho báo cáo hoặc subscribe/fetch theo kỳ) kết hợp tổng hợp ở tầng domain/service đáp ứng nhanh mà không cần Cloud Functions trả phí.
- Múi giờ vận hành mặc định của quán là giờ Việt Nam (`UTC+7`).
