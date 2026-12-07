# Feature Specification: Customer Order Tracking

**Feature Branch**: `009-customer-order-tracking`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 09 (Customer Order Tracking): Show customers the live progress and current-session history of only their own orders, including owned order detail with code/table/items/total/timeline, realtime status changes and rejection reason, reconnect/loading/error/terminal states, and ownership checks independent of table token."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi tiến độ đơn hàng theo thời gian thực (Priority: P1)

Khách hàng sau khi đặt đơn có thể mở màn hình theo dõi đơn hàng để xem trực tiếp trạng thái hiện tại của đơn (`Đơn mới`, `Đã xác nhận`, `Hoàn tất`, hoặc `Đã từ chối` kèm lý do tiếng Việt), cùng đầy đủ mã đơn, tên bàn, danh sách món, tổng tiền và dòng thời gian trạng thái.

**Why this priority**: Giúp khách hàng biết ngay quán đã nhận, đang xử lý hay đã hoàn tất đơn của mình mà không phải hỏi nhân viên.

**Independent Test**: Tạo một đơn ở phiên khách, chuyển trạng thái đơn từ phía quản trị (`new → confirmed → completed` hoặc `new → rejected` kèm lý do) và xác nhận giao diện khách tự động cập nhật trạng thái và lý do từ chối theo thời gian thực.

**Acceptance Scenarios**:

1. **Given** khách hàng vừa đặt đơn thành công và đang ở màn hình xác nhận hoặc theo dõi đơn, **When** quản trị viên xác nhận hoặc hoàn tất đơn, **Then** trạng thái và dòng thời gian trên màn hình khách tự động cập nhật mà không cần tải lại trang.
2. **Given** quản trị viên từ chối đơn kèm lý do tiếng Việt, **When** khách hàng xem chi tiết đơn, **Then** đơn hiển thị trạng thái `Đã từ chối`, lý do từ chối rõ ràng và kết thúc tiến trình xử lý.

---

### User Story 2 - Xem lịch sử đơn trong phiên hiện tại và khôi phục khi tải lại trang (Priority: P1)

Khách hàng có thể xem danh sách các đơn mình đã đặt trong phiên ẩn danh hiện tại (trên cùng thiết bị/trình duyệt), chọn từng đơn để xem chi tiết, và khi tải lại trang hoặc kết nối lại mạng vẫn tự động khôi phục đúng danh sách và trạng thái đơn của phiên đó.

**Why this priority**: Khách thường tải lại trang hoặc đặt thêm nhiều lượt trong một bữa ăn, nên cần xem lại tất cả đơn của mình mà không tạo nhầm đơn mới.

**Independent Test**: Đặt 2 đơn trong cùng một phiên khách, tải lại trang hoặc mở mục **Đơn của tôi**, xác nhận cả 2 đơn đều hiển thị đúng chi tiết và không có thao tác nào tạo thêm đơn mới.

**Acceptance Scenarios**:

1. **Given** khách đã đặt ít nhất một đơn trong phiên hiện tại, **When** khách tải lại trang hoặc mở danh sách đơn của tôi, **Then** hệ thống hiển thị đầy đủ các đơn thuộc phiên đó theo thứ tự mới nhất trước.
2. **Given** khách đang xem chi tiết hoặc chuyển đổi giữa các đơn trong lịch sử, **When** thực hiện các thao tác theo dõi, **Then** hệ thống không bao giờ tạo thêm đơn hàng mới.

---

### User Story 3 - Cô lập quyền sở hữu đơn độc lập với mã QR bàn (Priority: P2)

Mỗi khách hàng chỉ xem được các đơn thuộc đúng phiên ẩn danh đã tạo đơn đó; một khách hàng khác ngồi cùng bàn (quét cùng mã QR bàn) hoặc người dùng chưa có phiên hợp lệ không thể xem đơn của người khác.

**Why this priority**: Bảo vệ quyền riêng tư của từng khách hàng ngay cả khi dùng chung mã QR đặt tại bàn.

**Independent Test**: Phiên khách A tạo đơn trên Bàn 1; phiên khách B quét cùng mã QR Bàn 1 và mở danh sách đơn hoặc truy cập trực tiếp mã đơn của A để xác nhận B không thể xem đơn của A.

**Acceptance Scenarios**:

1. **Given** đơn hàng thuộc về phiên khách A trên Bàn 1, **When** phiên khách B mở màn hình theo dõi trên cùng Bàn 1, **Then** danh sách của B không chứa đơn của A và mọi truy cập trực tiếp vào đơn của A đều bị từ chối.

### Edge Cases

- Khi phiên khách chưa đặt đơn nào, màn hình theo dõi hiển thị trạng thái rỗng tiếng Việt thân thiện kèm nút quay lại thực đơn.
- Khi mất kết nối tạm thời lúc đang theo dõi, hiển thị thông báo tiếng Việt dễ hiểu và nút thử lại.
- Khi đơn đang ở trạng thái kết thúc (`completed` hoặc `rejected`), giao diện hiển thị rõ trạng thái kết thúc và không tiếp tục chờ cập nhật tiến độ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cung cấp giao diện theo dõi đơn hàng cho khách hàng để xem chi tiết đơn thuộc sở hữu của phiên hiện tại gồm mã đơn, tên bàn, danh sách món (tên, cỡ, số lượng, ghi chú, thành tiền), tổng tiền, trạng thái hiện tại và dòng thời gian trạng thái.
- **FR-002**: Hệ thống MUST cập nhật thay đổi trạng thái đơn (`new`, `confirmed`, `preparing`, `ready`, `completed`, `rejected`) và lý do từ chối theo thời gian thực ngay khi quản trị viên thao tác.
- **FR-003**: Hệ thống MUST hiển thị danh sách các đơn đã đặt trong phiên ẩn danh hiện tại, sắp xếp mới nhất trước, và cho phép mở từ màn hình xác nhận đặt đơn hoặc thanh thao tác trên trang thực đơn.
- **FR-004**: Khi khách tải lại trang hoặc kết nối lại trong cùng phiên hợp lệ, hệ thống MUST tự khôi phục danh sách và trạng thái theo dõi đơn của phiên đó.
- **FR-005**: Hệ thống MUST hiển thị đầy đủ các trạng thái tải (`loading`), rỗng (`empty`), lỗi kết nối kèm nút thử lại, và trạng thái kết thúc rõ ràng (`Hoàn tất` / `Đã từ chối`).
- **FR-006**: Quyền đọc đơn và lịch sử trạng thái MUST kiểm tra theo định danh phiên khách tạo đơn (`customerUid`), độc lập với mã QR bàn (`qrToken`).
- **FR-007**: Mọi thao tác trên màn hình theo dõi đơn MUST chỉ đọc dữ liệu, không bao giờ phát sinh tạo đơn mới.
- **FR-008**: Feature này MUST không triển khai lịch sử liên thiết bị, thông báo đẩy/SMS, chat trực tiếp hoặc theo dõi giao hàng.
- **FR-009**: Hệ thống MUST có kiểm thử tự động cho hiển thị tiến độ realtime, khôi phục lịch sử phiên hiện tại, trạng thái rỗng/lỗi/kết thúc và cô lập quyền đọc giữa các khách cùng bàn.

### Key Entities *(include if feature involves data)*

- **Order**: Đơn đặt món thuộc sở hữu của `customerUid`, gồm `orderCode`, `tableName`, `status`, `rejectionReason`, `items`, `totalAmountVnd`, `createdAt`, `updatedAt`.
- **Order Status Event**: Các mốc chuyển trạng thái của đơn (`fromStatus`, `toStatus`, `actorRole`, `reason`, `createdAt`) hiển thị thành dòng thời gian.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Thay đổi trạng thái đơn từ quản trị viên hiển thị trên giao diện khách trong vòng 3 giây ở điều kiện mạng bình thường.
- **SC-002**: 100% trường hợp tải lại trang trong cùng phiên ẩn danh khôi phục đúng danh sách đơn của phiên đó.
- **SC-003**: 100% phiên khách khác (kể cả cùng bàn QR) bị chặn đọc đơn không thuộc sở hữu của mình.
- **SC-004**: 100% đơn ở trạng thái `completed` hoặc `rejected` hiển thị rõ trạng thái kết thúc (kèm lý do từ chối nếu bị từ chối).

## Assumptions

- Phiên khách sử dụng Firebase Anonymous Auth hiện có trên trình duyệt; khi khách xóa dữ liệu trình duyệt hoặc đổi thiết bị sẽ tạo phiên mới (lịch sử liên thiết bị nằm ngoài phạm vi theo `Out of Scope`).
