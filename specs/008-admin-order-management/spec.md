# Feature Specification: Admin Order Management

**Feature Branch**: `008-admin-order-management`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 07 (Admin Order Management): Realtime order queue, recent-order list, order detail, search by order code, filters for table/status/date range, pagination, lifecycle transitions (new -> confirmed/rejected, confirmed -> preparing -> ready -> completed) with mandatory Vietnamese rejection reason, atomic status history & audit record, conflict detection, and admin-only transition enforcement."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Xem hàng đợi đơn hàng theo thời gian thực và chi tiết đơn (Priority: P1)

Quản trị viên mở trang quản lý đơn hàng để theo dõi ngay các đơn mới khách vừa gửi, xem hàng đợi đang xử lý (`new`, `confirmed`, `preparing`, `ready`), danh sách đơn gần đây và mở xem chi tiết từng đơn (mã đơn, bàn, danh sách món kèm cỡ/ghi chú, tổng tiền, trạng thái hiện tại và lịch sử chuyển trạng thái).

**Why this priority**: Giúp quán tiếp nhận đơn mới kịp thời ngay khi khách gửi đơn mà không cần tải lại trang thủ công.

**Independent Test**: Tạo một đơn mới từ giao diện khách và xác nhận đơn đó tự động xuất hiện trong danh sách đơn của quản trị viên với đầy đủ thông tin món, bàn, tổng tiền và trạng thái `đơn mới`.

**Acceptance Scenarios**:

1. **Given** quản trị viên đang mở màn hình Đơn hàng, **When** một khách hàng vừa đặt đơn mới thành công, **Then** đơn mới tự động hiển thị trong hàng đợi đang xử lý với đúng mã đơn, tên bàn, tổng tiền và thời gian đặt.
2. **Given** quản trị viên chọn một đơn hàng bất kỳ, **When** xem chi tiết đơn, **Then** hiển thị đầy đủ danh sách món (tên, cỡ nếu có, số lượng, ghi chú, thành tiền), tổng cộng, lý do từ chối (nếu có) và lịch sử trạng thái.

---

### User Story 2 - Xử lý vòng đời đơn hàng, lý do từ chối và chống xung đột (Priority: P1)

Quản trị viên duyệt nhận đơn mới (`new → confirmed`) hoặc từ chối kèm lý do tiếng Việt bắt buộc (`new → rejected`), sau đó cập nhật tiến độ chế biến (`confirmed → preparing → ready → completed`). Mỗi thao tác thành công đều lưu nguyên tử lịch sử trạng thái và nhật ký kiểm toán, đồng thời báo xung đột nếu đơn vừa bị thay đổi trước đó.

**Why this priority**: Là nghiệp vụ cốt lõi giúp quán kiểm soát trạng thái đơn từ lúc nhận đến khi hoàn tất và đảm bảo tính nhất quán dữ liệu.

**Independent Test**: Thực hiện tuần tự các bước `new → confirmed → preparing → ready → completed` trên một đơn; thử từ chối đơn khi để trống lý do để xác nhận bị chặn; thử chuyển trạng thái không hợp lệ hoặc từ dữ liệu cũ để xác nhận bị từ chối.

**Acceptance Scenarios**:

1. **Given** một đơn đang ở trạng thái `new`, **When** quản trị viên bấm xác nhận đơn, **Then** đơn chuyển sang `confirmed`, ghi nhận sự kiện trạng thái `new → confirmed` và bản ghi kiểm toán tương ứng.
2. **Given** một đơn đang ở trạng thái `new`, **When** quản trị viên chọn từ chối nhưng để trống lý do, **Then** hệ thống chặn thao tác và yêu cầu nhập lý do bằng tiếng Việt.
3. **Given** một đơn đang ở trạng thái `new` và quản trị viên nhập lý do từ chối hợp lệ, **When** xác nhận từ chối, **Then** đơn chuyển sang `rejected`, lưu lý do từ chối và ghi lịch sử + nhật ký kiểm toán.
4. **Given** một đơn vừa bị phiên quản trị khác chuyển sang trạng thái mới, **When** quản trị viên còn giữ trạng thái cũ bấm chuyển tiếp, **Then** hệ thống từ chối cập nhật và thông báo rõ trạng thái đơn vừa thay đổi để làm mới.

---

### User Story 3 - Tìm kiếm, lọc đơn hàng, phân trang lịch sử và bảo vệ quyền quản trị (Priority: P2)

Quản trị viên tìm kiếm đơn theo mã đơn, lọc theo bàn, theo trạng thái hoặc khoảng ngày, phân trang khi xem danh sách lịch sử dài; đồng thời hệ thống chặn tuyệt đối mọi tài khoản khách hoặc tài khoản chưa được cấp quyền quản trị thực hiện chuyển trạng thái đơn.

**Why this priority**: Giúp quán tra cứu nhanh các đơn cũ/theo bàn và đảm bảo an toàn phân quyền.

**Independent Test**: Tìm kiếm đúng mã đơn `NC-...`, lọc theo bàn/trạng thái/ngày và chuyển trang danh sách; thử thực hiện cập nhật trạng thái đơn bằng phiên khách ẩn danh và xác nhận bị từ chối.

**Acceptance Scenarios**:

1. **Given** có nhiều đơn ở nhiều bàn và trạng thái khác nhau, **When** quản trị viên nhập mã đơn hoặc chọn bộ lọc bàn/trạng thái/khoảng ngày, **Then** danh sách hiển thị đúng các đơn thỏa điều kiện và hỗ trợ xem thêm/phân trang cho dữ liệu cũ.
2. **Given** một phiên khách ẩn danh hoặc người dùng không phải quản trị viên đang hoạt động, **When** tìm cách thay đổi trạng thái đơn, **Then** hệ thống từ chối hoàn toàn.

### Edge Cases

- Chuyển trạng thái lùi (`ready → preparing`), nhảy cóc (`new → ready`) hoặc cập nhật đơn đã ở trạng thái kết thúc (`rejected`, `completed`) phải bị từ chối.
- Lý do từ chối chỉ toàn khoảng trắng hoặc vượt quá 300 ký tự phải được kiểm tra và xử lý hợp lệ.
- Khi không có đơn nào khớp bộ lọc hoặc chưa có đơn trong ngày, giao diện hiển thị trạng thái rỗng tiếng Việt rõ ràng kèm nút xóa bộ lọc.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cung cấp màn hình quản lý đơn hàng dành riêng cho quản trị viên đang hoạt động, hiển thị hàng đợi đang xử lý theo thời gian thực và danh sách đơn gần đây.
- **FR-002**: Quản trị viên MUST xem được chi tiết đầy đủ của đơn hàng gồm mã đơn, bàn, thời gian tạo/cập nhật, danh sách món (tên, cỡ, số lượng, ghi chú, thành tiền), tổng tiền, trạng thái hiện tại, lý do từ chối (nếu có) và lịch sử trạng thái.
- **FR-003**: Hệ thống MUST chỉ cho phép các chuyển đổi trạng thái hợp lệ: `new → confirmed`, `new → rejected`, `confirmed → preparing`, `preparing → ready`, và `ready → completed`.
- **FR-004**: Mọi chuyển đổi lùi, nhảy cóc hoặc xuất phát từ trạng thái kết thúc (`rejected`, `completed`) MUST bị từ chối cả ở giao diện lẫn quy tắc bảo mật dữ liệu.
- **FR-005**: Khi chuyển đơn sang `rejected`, hệ thống MUST bắt buộc nhập lý do từ chối tiếng Việt (1–300 ký tự sau khi cắt khoảng trắng đầu/cuối).
- **FR-006**: Mỗi lần chuyển trạng thái hợp lệ MUST cập nhật đồng thời trạng thái đơn, ghi bản ghi sự kiện trạng thái (`fromStatus → toStatus`, `actorUid`, `actorRole: 'admin'`, `note/reason`) và ghi nhật ký kiểm toán quản trị trong một giao dịch nguyên tử.
- **FR-007**: Hệ thống MUST kiểm tra trạng thái kỳ vọng (`expectedFromStatus`) khi cập nhật đơn; nếu đơn đã bị thay đổi trước đó, hệ thống MUST từ chối ghi đè và hiển thị thông báo xung đột bằng tiếng Việt.
- **FR-008**: Hệ thống MUST hỗ trợ tìm kiếm theo mã đơn, lọc theo bàn, theo trạng thái, theo khoảng ngày và phân trang danh sách đơn lịch sử.
- **FR-009**: Khách hàng ẩn danh và tài khoản quản trị bị khóa MUST bị chặn hoàn toàn khỏi việc đọc danh sách đơn toàn quán hoặc cập nhật trạng thái đơn.
- **FR-010**: Feature này MUST không triển khai trạng thái chế biến từng món riêng lẻ, kết nối máy in bếp, trừ kho, thu tiền/hoàn tiền hoặc xóa đơn hàng.
- **FR-011**: Hệ thống MUST có kiểm thử tự động cho bảng chuyển trạng thái hợp lệ/không hợp lệ, lý do từ chối bắt buộc, phát hiện xung đột, luồng giao diện quản lý đơn và quy tắc bảo mật chuyển trạng thái chỉ dành cho quản trị viên.

### Key Entities *(include if feature involves data)*

- **Order**: Đơn đặt món đã tạo từ Feature 06, được mở rộng trường xử lý gồm `status` (`'new' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'rejected'`), `rejectionReason` (tùy chọn khi `rejected`), `confirmedAt`, `completedAt`, `rejectedAt`, `updatedAt`.
- **Order Status Event**: Sự kiện lịch sử chuyển trạng thái (`fromStatus`, `toStatus`, `actorUid`, `actorRole: 'customer' | 'admin'`, `reason`, `createdAt`).
- **Audit Event**: Bản ghi kiểm toán thao tác quản trị (`actorUid`, `actorRole: 'admin'`, `action`, `entityType: 'order'`, `entityId`, `details`, `createdAt`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Đơn mới từ khách hiển thị trên màn hình quản trị trong vòng vài giây mà không cần tải lại trang.
- **SC-002**: 100% thao tác chuyển trạng thái hợp lệ (`new → confirmed → preparing → ready → completed` và `new → rejected` có lý do) cập nhật thành công kèm đủ bản ghi lịch sử và nhật ký kiểm toán.
- **SC-003**: 100% thao tác từ chối thiếu lý do, chuyển lùi, nhảy cóc hoặc cập nhật xung đột bị chặn với thông báo tiếng Việt rõ ràng.
- **SC-004**: 100% yêu cầu chuyển trạng thái từ danh tính khách hàng bị từ chối ở tầng bảo mật.

## Assumptions

- Quán sử dụng một vai trò quản trị viên (`admin`) duy nhất để tiếp nhận, chế biến và hoàn tất đơn (theo Hiến chương dự án v2.0.0, không tách giao diện `kitchen` riêng).
- Đường dẫn quản trị `/admin/orders` sẽ thay thế placeholder hiện tại bằng màn hình quản lý đơn hàng hoàn chỉnh.
