# Feature Specification: Customer Menu and Cart

**Feature Branch**: `006-customer-menu-cart`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 05 (Customer Menu and Cart): Allow a guest who opened a valid table QR to browse the menu and prepare an order without logging in, with anonymous table session, category navigation, search, M/L size selection, item notes, cart total preview, local cart recovery scoped to session and table, and unavailable-item feedback."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khách quét QR xem thực đơn theo bàn không cần đăng nhập (Priority: P1)

Khách hàng ngồi tại bàn quét mã QR để mở thẳng thực đơn của bàn đó bằng tiếng Việt trên điện
thoại, lọc theo danh mục (Gà rán, Cơm, Mỳ, Trà, Sữa chua...) hoặc tìm kiếm tên món mà không phải
tạo tài khoản hay đăng nhập.

**Why this priority**: Khách phải xem và tìm đúng món đang bán một cách nhanh chóng trên điện
thoại trước khi có thể chọn món vào giỏ hàng.

**Independent Test**: Mở đường dẫn QR của một bàn đang hoạt động; xác nhận thấy đúng tên bàn, các
danh mục đang bật và các món đang hiển thị; thử lọc danh mục và gõ từ khóa tìm món (có dấu hoặc
không dấu).

**Acceptance Scenarios**:

1. **Given** khách mở đường dẫn QR hợp lệ của một bàn đang hoạt động, **When** trang tải xong, **Then** giao diện hiển thị đúng tên bàn, các danh mục đang bật và danh sách món đang hiển thị mà không yêu cầu đăng nhập.
2. **Given** thực đơn đã tải, **When** khách chọn một danh mục hoặc nhập từ khóa tìm kiếm, **Then** chỉ các món khớp điều kiện được hiển thị theo đúng thứ tự.
3. **Given** một món đang ở trạng thái tạm hết (`hết món`), **When** hiển thị trên thực đơn, **Then** món hiển thị nhãn tạm hết rõ ràng và không cho phép thêm vào giỏ hàng.

---

### User Story 2 - Khách chọn món, cỡ đồ uống, số lượng và ghi chú vào giỏ hàng (Priority: P1)

Khách hàng thêm món ăn hoặc đồ uống (chọn cỡ `M` hoặc `L` đối với đồ uống có 2 cỡ), điều chỉnh
số lượng, nhập ghi chú riêng cho từng món (ví dụ *"ít đá"*, *"không cay"*) và xem tạm tính tổng
tiền chính xác ngay trên thanh giỏ hàng.

**Why this priority**: Đây là thao tác chuẩn bị đơn cốt lõi giúp khách kiểm soát đúng món, cỡ,
ghi chú và chi phí trước khi gửi đơn ở bước tiếp theo.

**Independent Test**: Thêm một món ăn và một món đồ uống cỡ `L` có ghi chú vào giỏ, tăng/giảm số
lượng, xóa bớt món, xác nhận số lượng món và tổng tạm tính cập nhật chính xác, và nút tiếp tục gửi
đơn bị vô hiệu hóa khi giỏ trống.

**Acceptance Scenarios**:

1. **Given** khách chọn một món còn bán, **When** bấm thêm vào giỏ (và chọn cỡ `M` hoặc `L` nếu món có biến thể cỡ), **Then** món được thêm vào giỏ với đúng đơn giá hiển thị và thanh giỏ hàng cập nhật số lượng cùng tổng tạm tính.
2. **Given** món đã có trong giỏ, **When** khách thay đổi số lượng hoặc nhập ghi chú, **Then** thành tiền dòng món và tổng tạm tính cập nhật chính xác; nếu giảm số lượng về 0 thì món được gỡ khỏi giỏ.
3. **Given** giỏ hàng đang trống, **When** khách mở xem giỏ, **Then** hệ thống hiển thị trạng thái giỏ trống bằng tiếng Việt và không cho tiếp tục bước gửi đơn.

---

### User Story 3 - Khôi phục giỏ hàng cục bộ theo đúng bàn và phiên khách (Priority: P2)

Mỗi khách hàng truy cập QR có một phiên ẩn danh gắn với bàn hiện tại; giỏ hàng tạm thời được
lưu cục bộ để khi khách tải lại trình duyệt không bị mất món đã chọn, đồng thời giỏ hàng giữa các
phiên khách khác nhau hoặc bàn khác nhau không ghi đè lên nhau.

**Why this priority**: Khách trên điện thoại thường chuyển ứng dụng hoặc lỡ tải lại trang; giữ lại
giỏ theo đúng bàn/phiên tránh phải chọn lại từ đầu mà vẫn cô lập giữa các khách.

**Independent Test**: Thêm món vào giỏ ở Bàn 1 rồi tải lại trang để xác nhận giỏ được khôi phục; mở
một phiên trình duyệt ẩn danh khác hoặc bàn khác và xác nhận giỏ hàng hoàn toàn độc lập.

**Acceptance Scenarios**:

1. **Given** khách đã thêm món vào giỏ tại một bàn hợp lệ, **When** tải lại trình duyệt trên cùng đường dẫn QR đó, **Then** giỏ hàng khôi phục đúng các món, cỡ, số lượng và ghi chú đã chọn.
2. **Given** hai khách dùng hai phiên trình duyệt riêng hoặc ở hai bàn khác nhau, **When** mỗi người thao tác giỏ hàng, **Then** giỏ hàng của người này không ghi đè hoặc lộ sang người kia.
3. **Given** một món trong giỏ vừa chuyển sang tạm hết hoặc bị ẩn trên thực đơn, **When** khách xem lại giỏ hàng, **Then** hệ thống đánh dấu món không còn phục vụ để khách cập nhật lại giỏ.

### Edge Cases

- Đường dẫn không có mã bàn hợp lệ, mã đã thu hồi hoặc bàn đang tạm khóa phải tiếp tục chặn hiển thị thực đơn đặt món.
- Số lượng mỗi dòng món trong giỏ phải nằm trong giới hạn hợp lý (tối thiểu `1`, tối đa `20`).
- Ghi chú món có khoảng trắng thừa hoặc quá dài phải được cắt gọn (tối đa `300` ký tự).
- Cùng một món đồ uống nhưng chọn cỡ `M` và cỡ `L` (hoặc ghi chú khác nhau) phải được quản lý rõ ràng, không cộng nhầm giá giữa hai cỡ.
- Màn hình điện thoại nhỏ từ `360 px` trở lên không được bị tràn ngang hoặc bị thanh giỏ hàng che mất món cuối danh sách.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST tạo và duy trì một phiên khách hàng ẩn danh gắn với bàn hợp lệ từ mã QR mà không yêu cầu đăng nhập hay tạo tài khoản.
- **FR-002**: Hệ thống MUST hiển thị thực đơn công khai bằng tiếng Việt gồm các danh mục đang bật và các món đang hiển thị theo đúng thứ tự.
- **FR-003**: Khách MUST có thể lọc món theo từng danh mục hoặc tìm kiếm theo tên/mô tả (hỗ trợ cả có dấu và không dấu).
- **FR-004**: Món ở trạng thái tạm hết (`isAvailable == false`) MUST hiển thị nhãn rõ ràng và MUST NOT cho phép thêm vào giỏ hàng.
- **FR-005**: Với món có biến thể kích cỡ (`M` / `L`), khách MUST chọn cỡ trước khi thêm vào giỏ và giỏ hàng MUST lưu đúng đơn giá theo cỡ đã chọn.
- **FR-006**: Khách MUST có thể thêm món, xóa món, tăng/giảm số lượng (`1–20`) và nhập/sửa ghi chú (tối đa `300` ký tự) cho từng dòng món trong giỏ.
- **FR-007**: Hệ thống MUST tính và hiển thị tổng số lượng món cùng tổng tiền tạm tính dựa trên đơn giá hiện hành của thực đơn.
- **FR-008**: Hệ thống MUST lưu và khôi phục giỏ hàng tạm ở phía trình duyệt theo cặp khóa `(phiên khách, mã bàn)` để không bị mất khi tải lại trang và không ghi đè giữa các phiên hoặc bàn khác nhau.
- **FR-009**: Khi món đang có trong giỏ trở thành tạm hết hoặc bị ẩn khỏi thực đơn, hệ thống MUST cảnh báo bằng tiếng Việt ngay trong giỏ hàng và chặn tiếp tục đặt đơn cho đến khi khách xử lý.
- **FR-010**: Khi giỏ hàng trống, hệ thống MUST hiển thị thông báo giỏ trống và không cho phép chuyển sang bước xác nhận gửi đơn.
- **FR-011**: Giao diện thực đơn và giỏ hàng MUST ưu tiên thiết kế mobile-first từ `360 px`, nút chạm dễ bấm (`>= 44 px`) và thanh giỏ hàng không che khuất nội dung cuối trang.
- **FR-012**: Feature này MUST không triển khai bước tạo đơn hàng cuối cùng lên máy chủ, thanh toán online, địa chỉ giao hàng hoặc hồ sơ tài khoản khách hàng.

### Key Entities *(include if feature involves data)*

- **Customer Table Session**: Phiên làm việc tạm thời của khách gắn với mã định danh phiên ẩn danh và mã bàn hợp lệ đã quét từ QR.
- **Cart Item**: Một dòng món trong giỏ hàng tạm, gồm mã món, tên món, cỡ đã chọn (nếu có), đơn giá hiển thị (VNĐ), số lượng (`1–20`), ghi chú (`<= 300` ký tự) và trạng thái khả dụng hiện tại.
- **Cart**: Tập hợp các dòng món tạm thời gắn với một phiên và bàn cụ thể, cùng tổng số món và tổng tạm tính.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Khách quét QR hợp lệ mở được thực đơn và thêm món đầu tiên vào giỏ trong vòng 30 giây mà không cần hướng dẫn hay đăng nhập.
- **SC-002**: 100% thao tác lọc danh mục và tìm kiếm món trả về đúng danh sách món đang hiển thị phù hợp.
- **SC-003**: 100% thao tác thêm, đổi cỡ M/L, đổi số lượng, xóa món và nhập ghi chú cập nhật đúng số lượng và tổng tiền tạm tính.
- **SC-004**: 100% trường hợp giỏ trống hoặc chứa món tạm hết bị chặn chuyển sang bước gửi đơn.
- **SC-005**: 100% giỏ hàng trên các phiên hoặc bàn khác nhau hoạt động độc lập, không ghi đè dữ liệu của nhau khi tải lại trang.
- **SC-006**: Giao diện khách hàng hiển thị trọn vẹn, không tràn ngang ở chiều rộng `360 px` và `430 px`.

## Assumptions

- Việc gửi đơn chính thức lên hệ thống (gọi hàm tạo đơn, chống trùng idempotency và chuyển sang trang xác nhận) thuộc Feature 06 (`06-order-placement`); nút hành động chính trong giỏ hàng ở feature này sẽ chuẩn bị sẵn ranh giới để nối vào Feature 06.
- Định danh phiên khách ẩn danh được khởi tạo tự động bằng Firebase Anonymous Auth (hoặc fallback session ID cục bộ khi chạy test đơn vị) mà khách không nhìn thấy bất kỳ màn hình đăng nhập nào.
