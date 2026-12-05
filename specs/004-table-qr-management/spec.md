# Feature Specification: Table and QR Management

**Feature Branch**: `004-table-qr-management`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 03 (Table and QR Management): Let admin manage restaurant tables (including the 8-table 2x4 floor plan), produce unique opaque QR entries for each active table, preview/download/print QR cards, validate public table entry and show clear messages for inactive/invalid QR links, and record audit events."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin quản lý danh sách và sơ đồ bàn (Priority: P1)

Quản trị viên xem toàn bộ bàn của quán theo sơ đồ trực quan (mặc định 8 bàn chia 2 dãy cùng vị
trí cửa ra vào), có thể thêm bàn mới, chỉnh sửa tên/vị trí/thứ tự hiển thị và bật hoặc tạm khóa
từng bàn với mã bàn duy nhất.

**Why this priority**: Nếu quán không quản lý được danh sách bàn chính xác và trạng thái phục vụ
của từng bàn thì mã QR sẽ dẫn nhầm bàn hoặc cho phép đặt món vào bàn đang đóng.

**Independent Test**: Đăng nhập quyền admin, mở trang quản lý bàn, tạo một bàn mới với mã duy
nhất, thử nhập mã trùng để kiểm tra cảnh báo lỗi, chỉnh sửa tên bàn và chuyển trạng thái tạm khóa
rồi mở lại.

**Acceptance Scenarios**:

1. **Given** admin đã đăng nhập, **When** mở mục quản lý bàn, **Then** hệ thống hiển thị đầy đủ các bàn kèm mã bàn, tên bàn, vị trí trên sơ đồ và trạng thái hoạt động.
2. **Given** admin nhập mã bàn duy nhất và tên bàn hợp lệ, **When** lưu bàn mới, **Then** bàn được lưu bền vững và xuất hiện trên sơ đồ quản trị.
3. **Given** admin nhập mã bàn trùng với một bàn đã có, **When** gửi biểu mẫu, **Then** hệ thống từ chối lưu và hiển thị thông báo lỗi tiếng Việt ngay tại trường mã bàn.
4. **Given** một bàn đang hoạt động, **When** admin chuyển sang tạm khóa hoặc sửa tên/thứ tự hiển thị, **Then** thay đổi được lưu và cập nhật ngay cho các lần truy cập sau.

---

### User Story 2 - Admin xem, tải và in mã QR cho từng bàn (Priority: P1)

Quản trị viên chọn bất kỳ bàn nào để xem mã QR riêng của bàn đó, tải ảnh QR có sẵn tên quán và
số bàn để dán tại bàn, in nhanh toàn bộ thẻ QR, hoặc cấp lại mã QR mới khi cần thu hồi mã cũ.

**Why this priority**: Mỗi bàn cần một điểm vào QR riêng biệt, dễ in ấn và có thể thu hồi khi mã
bị rách, thất lạc hoặc bị chia sẻ ra ngoài quán.

**Independent Test**: Chọn một bàn đang hoạt động, xem mã QR và đường dẫn đi kèm, tải xuống tệp
ảnh thẻ QR, mở trang in, sau đó thực hiện cấp lại mã QR mới và xác nhận mã cũ không còn khớp.

**Acceptance Scenarios**:

1. **Given** bàn đã được lưu, **When** admin chọn bàn đó, **Then** hệ thống hiển thị mã QR tương ứng cùng đường dẫn gọi món không chứa thông tin đăng nhập nhân viên hay dữ liệu khách hàng.
2. **Given** admin muốn dán mã lên bàn, **When** chọn tải ảnh QR hoặc in tất cả mã QR, **Then** hệ thống tạo được bản tải về hoặc bản in rõ ràng gồm tên quán, tên bàn và mã QR.
3. **Given** mã QR của bàn bị lộ hoặc cần thay thế, **When** admin chọn cấp lại mã QR mới, **Then** hệ thống tạo mã nhận diện mới cho bàn và làm mã cũ mất hiệu lực.

---

### User Story 3 - Khách hàng mở đúng bàn khi quét mã QR (Priority: P1)

Khách hàng quét mã QR tại bàn bằng điện thoại để vào trang gọi món; hệ thống tự động xác thực
bàn tồn tại và đang hoạt động để hiển thị đúng tên bàn, đồng thời chặn đặt món với thông báo rõ
ràng nếu mã QR sai, đã bị thu hồi hoặc bàn đang tạm khóa.

**Why this priority**: Ngăn khách đặt nhầm bàn hoặc gửi đơn cho bàn chưa mở phục vụ.

**Independent Test**: Mở đường dẫn QR của một bàn đang hoạt động để xác nhận hiển thị đúng tên bàn;
sau đó mở đường dẫn với mã sai hoặc của một bàn đang tạm khóa để xác nhận hệ thống báo lỗi tiếng
Việt và không cho tiếp tục đặt món.

**Acceptance Scenarios**:

1. **Given** bàn đang hoạt động và mã QR hợp lệ, **When** khách mở đường dẫn từ QR, **Then** giao diện khách hiển thị đúng tên bàn mà không cần đăng nhập.
2. **Given** đường dẫn QR chứa mã không tồn tại hoặc đã bị cấp lại mã mới, **When** khách mở trang, **Then** hệ thống hiển thị thông báo tiếng Việt hướng dẫn liên hệ nhân viên và không mở phiên đặt món.
3. **Given** bàn đang ở trạng thái tạm khóa, **When** khách quét mã QR của bàn đó, **Then** hệ thống thông báo bàn hiện chưa phục vụ và không cho bắt đầu đặt món.

---

### User Story 4 - Kiểm soát quyền và ghi nhận lịch sử thay đổi bàn (Priority: P2)

Chỉ quản trị viên đang hoạt động mới có quyền thêm, sửa, bật/tắt hoặc cấp lại mã QR của bàn; mọi
thay đổi quản trị đối với bàn đều được lưu nhật ký đối soát.

**Why this priority**: Đảm bảo trách nhiệm giải trình và ngăn khách hàng hoặc người không có quyền
tự sửa thông tin bàn.

**Independent Test**: Thử gửi yêu cầu tạo hoặc sửa bàn từ phiên chưa đăng nhập hoặc phiên khách hàng
và xác nhận bị từ chối; thực hiện thay đổi bằng tài khoản admin và kiểm tra có bản ghi nhật ký tương
ứng.

**Acceptance Scenarios**:

1. **Given** người dùng chưa đăng nhập hoặc đang ở phiên khách hàng, **When** tìm cách tạo, sửa, khóa bàn hoặc đổi mã QR, **Then** hệ thống từ chối ở tầng bảo vệ dữ liệu.
2. **Given** admin tạo, sửa, bật/tắt hoặc cấp lại mã QR cho bàn, **When** thao tác thành công, **Then** hệ thống ghi lại sự kiện nhật ký gồm người thực hiện, hành động và thời gian.

### Edge Cases

- Mã bàn nhập vào có chữ hoa/thường hoặc khoảng trắng khác nhau (ví dụ `ban-01` và `BAN-01`) phải được chuẩn hóa để không tạo trùng.
- Khách mở trang gốc khi chưa có mã bàn trên đường dẫn vẫn thấy hướng dẫn quét mã QR tại bàn thay vì báo lỗi hệ thống.
- Khách lưu bookmark một đường dẫn QR cũ rồi quay lại sau khi admin đã cấp lại mã mới phải bị từ chối và hướng dẫn quét mã mới trên bàn.
- Mất kết nối khi tải thông tin bàn từ QR phải hiển thị trạng thái lỗi tiếng Việt kèm nút thử lại.
- Tạm khóa một bàn trong lúc đang có nhiều bàn khác không được ảnh hưởng đến các bàn đang hoạt động còn lại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cho phép quản trị viên xem danh sách và sơ đồ trực quan các bàn của quán (khởi tạo mặc định 8 bàn theo 2 dãy và vị trí cửa ra vào).
- **FR-002**: Hệ thống MUST cho phép quản trị viên tạo bàn mới và chỉnh sửa tên hiển thị, vị trí/thứ tự hiển thị của bàn.
- **FR-003**: Mỗi bàn MUST có mã bàn duy nhất (được chuẩn hóa không phân biệt hoa thường) và hệ thống MUST từ chối mã trùng với thông báo lỗi tại trường nhập.
- **FR-004**: Mỗi bàn MUST có mã nhận diện QR riêng biệt, không tuần tự dễ đoán, và không chứa thông tin đăng nhập nhân viên hay thông tin cá nhân khách hàng.
- **FR-005**: Hệ thống MUST cho phép quản trị viên bật hoặc tạm khóa trạng thái phục vụ của từng bàn.
- **FR-006**: Hệ thống MUST cho phép quản trị viên xem trước mã QR, tải ảnh thẻ QR của từng bàn và in toàn bộ mã QR của quán.
- **FR-007**: Hệ thống MUST cho phép quản trị viên cấp lại mã QR mới cho bàn và làm mất hiệu lực mã QR cũ ngay sau khi cấp lại.
- **FR-008**: Khi khách hàng truy cập qua đường dẫn QR, hệ thống MUST xác thực mã nhận diện QR khớp với một bàn tồn tại và đang hoạt động.
- **FR-009**: Khi mã QR không hợp lệ, đã bị thu hồi hoặc bàn đang tạm khóa, hệ thống MUST hiển thị thông báo tiếng Việt rõ ràng và không cho phép bắt đầu đặt món.
- **FR-010**: Hệ thống MUST lưu dữ liệu bàn bền vững để trạng thái bàn và mã QR được đồng bộ giữa quản trị viên và khách hàng.
- **FR-011**: Chỉ quản trị viên đang hoạt động mới được tạo, sửa, bật/tắt hoặc cấp lại mã QR của bàn; khách hàng chỉ được đọc thông tin tối thiểu của bàn đang hoạt động tương ứng với mã QR hợp lệ.
- **FR-012**: Mọi thao tác tạo, sửa, bật/tắt hoặc cấp lại mã QR bàn MUST ghi nhận một sự kiện nhật ký đối soát.
- **FR-013**: Feature này MUST không triển khai đặt chỗ trước, gộp bàn, phân công nhân viên phục vụ bàn hoặc dịch vụ in ấn vật lý bên ngoài.

### Key Entities *(include if feature involves data)*

- **Table**: Bàn phục vụ trong quán, gồm định danh, mã bàn duy nhất chuẩn hóa, tên hiển thị, vị trí sơ đồ (hàng/cột/thứ tự), mã nhận diện QR hiện hành, trạng thái hoạt động và thời gian tạo/cập nhật.
- **Audit Event**: Bản ghi đối soát thao tác quản trị trên bàn, gồm người thực hiện, vai trò (`admin`), loại hành động, mã bàn bị tác động, tóm tắt thay đổi và thời gian.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% bàn được lưu thành công có mã QR duy nhất mở đúng tên bàn trên giao diện khách hàng.
- **SC-002**: 100% thao tác nhập mã bàn trùng bị chặn và báo lỗi tiếng Việt rõ ràng trước khi lưu.
- **SC-003**: 100% lượt truy cập bằng mã QR sai, mã cũ đã thu hồi hoặc bàn đang tạm khóa bị chặn bắt đầu đặt món và nhận được hướng dẫn tiếng Việt phù hợp.
- **SC-004**: 100% thao tác thay đổi dữ liệu bàn từ người chưa đăng nhập hoặc phiên khách hàng bị từ chối ở tầng bảo vệ dữ liệu.
- **SC-005**: 100% thao tác quản trị bàn thành công tạo ra đúng một bản ghi nhật ký đối soát.
- **SC-006**: Quản trị viên có thể xem sơ đồ 8 bàn, tải ảnh QR và mở bản in cho toàn bộ bàn trong vòng 1 phút thao tác.

## Assumptions

- Sơ đồ khởi tạo ban đầu gồm 8 bàn (`Bàn 1` đến `Bàn 8`) chia 2 dãy theo bố cục quán Ngô Chicken hiện tại và được giữ làm dữ liệu khởi tạo mặc định.
- Đường dẫn QR của khách hàng dùng chung cấu trúc tên miền của website và truyền mã nhận diện bàn qua tham số đường dẫn an toàn.
- Khách hàng vẫn truy cập không cần đăng nhập theo Constitution v2.0.0.
- Các quy tắc bảo mật dữ liệu bàn và nhật ký sẽ được kiểm thử trên môi trường giả lập cục bộ.
