# Feature Specification: Order Placement

**Feature Branch**: `007-order-placement`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 06 (Order Placement): Convert a valid customer cart into exactly one trusted, correctly priced new order with final table/session/availability validation, immutable item snapshots, idempotency key preventing duplicates, atomic initial status event, order confirmation screen, and owner-only read isolation."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khách hàng gửi đơn đặt món và nhận xác nhận (Priority: P1)

Khách hàng kiểm tra lại giỏ hàng (món, cỡ, số lượng, ghi chú, tổng tạm tính) rồi bấm gửi đơn;
hệ thống tạo đơn hàng mới cho đúng bàn đang ngồi, xóa giỏ hàng hiện tại và hiển thị màn hình
xác nhận gồm mã đơn, số bàn, chi tiết món, tổng tiền và trạng thái `đơn mới`.

**Why this priority**: Đây là bước chuyển đổi giỏ hàng tạm thành đơn hàng chính thức để quán có thể
tiếp nhận và chế biến.

**Independent Test**: Mở giỏ hàng có ít nhất một món hợp lệ trên một bàn đang hoạt động, bấm gửi
đơn và xác nhận nhận được mã đơn mới, đúng tên bàn, đúng tổng tiền, trạng thái ban đầu là `đơn mới`
và giỏ hàng được làm trống.

**Acceptance Scenarios**:

1. **Given** khách đang ở bàn hợp lệ với giỏ hàng có ít nhất một món còn bán, **When** bấm gửi đơn, **Then** hệ thống tạo một đơn hàng trạng thái `đơn mới`, xóa giỏ hàng tạm và hiển thị thông tin xác nhận đơn.
2. **Given** đơn hàng vừa được tạo thành công, **When** khách xem màn hình xác nhận, **Then** hiển thị đầy đủ mã đơn, tên bàn, danh sách món (kèm cỡ và ghi chú nếu có), tổng tiền và trạng thái `đơn mới`.

---

### User Story 2 - Tính giá tin cậy, kiểm tra lại khả dụng và chống tạo đơn trùng (Priority: P1)

Hệ thống luôn tự xác thực lại bàn, danh mục, trạng thái còn bán và đơn giá hiện hành tại thời
điểm nhận đơn (bỏ qua mọi tổng tiền do trình duyệt gửi lên), đồng thời dùng khóa chống trùng để
việc bấm đúp hoặc thử lại sau lỗi mạng chỉ tạo tối đa một đơn.

**Why this priority**: Ngăn gian lận giá từ trình duyệt, ngăn đặt món vừa hết hàng hoặc bàn vừa bị
khóa, và tránh tạo hai đơn giống hệt nhau khi mạng chập chờn.

**Independent Test**: Thử gửi yêu cầu đặt đơn với giá giả mạo từ trình duyệt để xác nhận tổng tiền
được tính theo giá thực đơn thật; gửi lặp lại cùng một khóa chống trùng hai lần để xác nhận chỉ tồn
tại một đơn; thử gửi đơn khi món vừa tắt bán hoặc bàn vừa khóa để xác nhận bị từ chối.

**Acceptance Scenarios**:

1. **Given** trình duyệt gửi đơn kèm giá hoặc tổng tiền bị chỉnh sửa, **When** hệ thống xử lý đặt đơn, **Then** đơn hàng lưu đơn giá và tổng tiền tính từ dữ liệu thực đơn hiện hành.
2. **Given** khách bấm gửi đơn hai lần liên tiếp hoặc thử lại với cùng một khóa chống trùng, **When** hệ thống xử lý, **Then** chỉ có đúng một đơn được tạo và lần thử lại trả về chính đơn đã tạo đó.
3. **Given** bàn vừa bị khóa hoặc một món trong giỏ vừa chuyển sang tạm hết/ẩn, **When** khách gửi đơn, **Then** hệ thống từ chối tạo đơn và thông báo bằng tiếng Việt để khách cập nhật giỏ.
4. **Given** giá một món thay đổi trong lúc khách đang giữ giỏ hàng, **When** khách gửi đơn, **Then** đơn được tính theo giá hiện hành mới nhất (hoặc yêu cầu khách xác nhận lại nếu có chênh lệch).

---

### User Story 3 - Bảo vệ quyền xem đơn và ghi nhận sự kiện trạng thái khởi đầu (Priority: P2)

Mỗi đơn mới tạo đều gắn chặt với định danh phiên khách tạo đơn và lưu kèm sự kiện trạng thái đầu
tiên (`none → new`) trong cùng một giao dịch nguyên tử; các phiên khách ẩn danh khác không thể
đọc được đơn của người khác.

**Why this priority**: Đảm bảo lịch sử trạng thái đầy đủ ngay từ lúc sinh đơn và bảo vệ quyền riêng
tư đơn hàng giữa các khách hàng khác nhau.

**Independent Test**: Tạo một đơn hàng ở phiên khách A, kiểm tra sự kiện trạng thái khởi đầu tồn
tại với người thực hiện là hệ thống; thử đọc đơn đó từ phiên khách B (hoặc chưa đăng nhập) và xác
nhận bị từ chối.

**Acceptance Scenarios**:

1. **Given** một đơn mới được tạo thành công, **When** kiểm tra lịch sử trạng thái của đơn, **Then** tồn tại đúng một sự kiện khởi đầu từ `null` sang `new` được ghi nguyên tử cùng đơn hàng.
2. **Given** đơn hàng thuộc về phiên khách A, **When** một phiên khách B khác (kể cả ngồi cùng bàn) tìm cách đọc đơn đó, **Then** hệ thống từ chối truy cập.

### Edge Cases

- Giỏ hàng trống, số lượng `<= 0` hoặc `> 20`, hoặc có quá 30 dòng món khác nhau phải bị từ chối.
- Ghi chú món vượt quá 300 ký tự phải được cắt gọn hoặc từ chối hợp lệ.
- Mất kết nối khi đang gửi đơn phải giữ nguyên giỏ hàng và giữ nguyên khóa chống trùng để khách bấm thử lại mà không bị trùng đơn.
- Món đồ uống có cỡ `M` / `L` phải đối chiếu đúng đơn giá của cỡ đã chọn trên thực đơn hiện hành.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST xác thực bàn đang tồn tại và đang hoạt động tại thời điểm gửi đơn.
- **FR-002**: Hệ thống MUST xác thực mọi món trong đơn đều thuộc danh mục đang bật, đang hiển thị và đang ở trạng thái còn bán.
- **FR-003**: Hệ thống MUST kiểm tra số lượng từng dòng món (`1–20`) và giới hạn số dòng món hợp lệ (`1–30`), đồng thời chuẩn hóa ghi chú (`<= 300` ký tự).
- **FR-004**: Hệ thống MUST tự đọc đơn giá hiện hành (kèm đúng giá theo cỡ `M`/`L` nếu có) để tính thành tiền từng dòng và tổng tiền đơn hàng, bỏ qua mọi giá/tổng tiền từ trình duyệt.
- **FR-005**: Mỗi dòng món trong đơn đã tạo MUST lưu bản chụp cố định (`tên món`, `cỡ`, `đơn giá lúc đặt`, `số lượng`, `ghi chú`, `thành tiền`) để thay đổi thực đơn sau này không làm sai lệch đơn cũ.
- **FR-006**: Hệ thống MUST yêu cầu một khóa chống trùng (`idempotencyKey`) gắn với phiên khách cho mỗi lần gửi đơn; gửi lại cùng khóa MUST trả về đơn đã tạo trước đó mà không tạo đơn thứ hai.
- **FR-007**: Hệ thống MUST tạo bản ghi đơn hàng (trạng thái ban đầu `new`), bản ghi sự kiện trạng thái khởi đầu (`null → new`) và đánh dấu khóa chống trùng trong một giao dịch nguyên tử.
- **FR-008**: Hệ thống MUST sinh mã đơn dễ đọc cho quán và khách (ví dụ `NC-YYYYMMDD-XXXX`) kèm thông tin bàn, danh sách món, tổng tiền và thời gian tạo.
- **FR-009**: Khi gửi đơn thành công, giao diện khách MUST làm trống giỏ hàng tạm của bàn hiện tại và hiển thị màn hình xác nhận đơn bằng tiếng Việt.
- **FR-010**: Khi gặp lỗi mạng hoặc trạng thái không xác định lúc gửi đơn, giao diện MUST giữ nguyên giỏ hàng và khóa chống trùng để khách thử lại an toàn.
- **FR-011**: Khách hàng MUST chỉ đọc được các đơn do chính phiên của mình tạo; khách hàng không thể trực tiếp ghi hoặc sửa đổi bản ghi đơn hàng ngoài quy trình đặt đơn tin cậy.
- **FR-012**: Feature này MUST không triển khai màn hình xác nhận/từ chối đơn của admin, thu tiền trực tuyến, hoàn tiền hoặc trang lịch sử theo dõi nhiều đơn (thuộc Feature 07 và 09).
- **FR-013**: Hệ thống MUST có kiểm thử tự động cho tính giá tin cậy, chống trùng idempotency, từ chối món hết/bàn khóa và cô lập quyền đọc đơn hàng.

### Key Entities *(include if feature involves data)*

- **Order**: Đơn đặt món tại bàn, gồm định danh, mã đơn, mã bàn, tên bàn, định danh phiên khách tạo đơn, danh sách bản chụp món (`Order Item`), tổng số món, tổng tiền VNĐ, trạng thái hiện tại (`new`) và thời gian tạo/cập nhật.
- **Order Item**: Bản chụp cố định một dòng món trong đơn, gồm mã món, tên món, cỡ (nếu có), đơn giá lúc đặt, số lượng, ghi chú và thành tiền.
- **Order Status Event**: Sự kiện chuyển trạng thái của đơn (`fromStatus: null`, `toStatus: 'new'`, `actorUid`, `actorRole: 'customer' | 'system'`, `createdAt`).
- **Order Idempotency Key**: Bản ghi chống gửi trùng gắn theo `(customerUid, idempotencyKey)` trỏ tới `orderId` đã tạo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% đơn kiểm thử tạo thành công có đúng bàn, bản chụp món, tổng tiền khớp bảng giá hiện hành và trạng thái `new`.
- **SC-002**: 100% thao tác gửi lặp lại cùng khóa chống trùng tạo đúng tối đa 1 đơn.
- **SC-003**: 100% yêu cầu giả mạo giá từ trình duyệt bị bỏ qua (luôn tính theo giá máy chủ/dữ liệu gốc).
- **SC-004**: 100% yêu cầu đặt món khi bàn bị khóa hoặc món hết bán bị chặn trước khi tạo đơn.
- **SC-005**: 100% phiên khách khác không đọc hoặc sửa được đơn không thuộc sở hữu của mình.
- **SC-006**: Khách hoàn tất gửi đơn từ giỏ hàng trên điện thoại trong vài giây với thông báo tiếng Việt rõ ràng.

## Assumptions

- Màn hình xác nhận đơn sau khi đặt thành công là một phần của Feature 06; trang theo dõi tiến độ nhiều đơn & đánh giá thuộc Feature 09 và 10.
- Ở môi trường phát triển cục bộ không dùng Cloud Functions emulator riêng (hoặc khi dùng Cloud Functions), logic tạo đơn tin cậy được đặt trong ranh giới rõ ràng (`functions/` cho production/Cloud Functions và có thể test trực tiếp bằng transaction/unit/rules tests).
