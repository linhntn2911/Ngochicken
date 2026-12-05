# Feature Specification: Menu Catalog Management

**Feature Branch**: `005-menu-catalog-management`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 04 (Menu Catalog Management): Let admin maintain accurate customer-facing categories, menu items, prices (including M/L sizes from Ngô Chicken's drink menu), images and availability, with guarded category deletion, public read model, and audit records."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin quản lý danh mục thực đơn (Priority: P1)

Quản trị viên tạo, chỉnh sửa, sắp xếp thứ tự, bật/tắt và xóa (có bảo vệ) các danh mục món ăn
và đồ uống của quán Ngô Chicken.

**Why this priority**: Danh mục là khung tổ chức thực đơn; nếu không có danh mục rõ ràng và ngăn
xóa nhầm danh mục đang chứa món, thực đơn khách hàng sẽ bị lộn xộn hoặc mất liên kết.

**Independent Test**: Đăng nhập quyền admin, tạo một danh mục mới, sửa tên và thứ tự hiển thị,
thử xóa một danh mục đang chứa món để xác nhận hệ thống chặn lại, sau đó tắt/bật danh mục.

**Acceptance Scenarios**:

1. **Given** admin đã đăng nhập, **When** tạo hoặc sửa danh mục với tên hợp lệ và thứ tự hiển thị, **Then** danh mục xuất hiện đúng thứ tự trong danh sách quản trị và thực đơn công khai khi đang bật.
2. **Given** một danh mục đang được tạm tắt, **When** kiểm tra thực đơn khách hàng, **Then** danh mục đó và các món bên trong không hiển thị để đặt món mới.
3. **Given** một danh mục vẫn còn món ăn liên kết, **When** admin yêu cầu xóa danh mục đó, **Then** hệ thống từ chối xóa và giải thích bằng tiếng Việt cần chuyển hoặc xóa các món trước.

---

### User Story 2 - Admin quản lý món ăn, giá và trạng thái phục vụ (Priority: P1)

Quản trị viên thêm, sửa, sắp xếp thứ tự, gán danh mục, nhập giá nguyên dương (VNĐ) — bao gồm tùy
chọn giá theo cỡ `M` / `L` cho các món đồ uống của quán — và bật/tắt trạng thái hiển thị hoặc
còn bán của từng món.

**Why this priority**: Thực đơn chính xác về giá và trạng thái còn bán ngăn khách đặt nhầm món
đã hết hoặc sai giá tiền.

**Independent Test**: Tạo một món mới với giá hợp lệ (và một món đồ uống có 2 cỡ M/L), kiểm tra
món xuất hiện trong đúng danh mục; thử nhập giá 0 hoặc âm để xác nhận bị từ chối; tắt trạng thái
còn bán và xác nhận món không thể được chọn đặt mới.

**Acceptance Scenarios**:

1. **Given** admin nhập tên món, danh mục hợp lệ và giá VNĐ nguyên dương (hoặc bảng giá cỡ M/L hợp lệ), **When** lưu món, **Then** món được lưu bền vững với đúng thông tin và thứ tự hiển thị.
2. **Given** admin nhập giá bằng 0, số âm, thiếu tên hoặc thiếu danh mục, **When** gửi biểu mẫu, **Then** hệ thống từ chối lưu và báo lỗi tiếng Việt ngay tại trường không hợp lệ.
3. **Given** món tạm hết hàng, **When** admin tắt trạng thái còn bán (`hết món`), **Then** trạng thái cập nhật ngay để khách không thể thêm món đó vào đơn mới.
4. **Given** món bị ẩn khỏi thực đơn, **When** khách xem thực đơn công khai, **Then** món bị ẩn không xuất hiện trong danh sách gọi món.

---

### User Story 3 - Quản lý hình ảnh món ăn gọn nhẹ (Priority: P2)

Quản trị viên tải lên hoặc thay thế hình ảnh cho từng món ăn từ ảnh chụp thực tế của quán; hệ
thống tối ưu kích thước ảnh trước khi lưu, từ chối định dạng hoặc dung lượng không hợp lệ, và
dùng ảnh thay thế mặc định khi món chưa có ảnh hoặc ảnh lỗi.

**Why this priority**: Hình ảnh giúp khách dễ chọn món trên điện thoại, nhưng phải tối ưu dung
lượng để khoảng 50 món vẫn tải mượt mà trên mạng di động.

**Independent Test**: Tải lên một ảnh hợp lệ cho món ăn và kiểm tra ảnh hiển thị; thử tải lên tệp
không phải ảnh (hoặc vượt giới hạn dung lượng) để xác nhận bị từ chối bằng tiếng Việt; kiểm tra
món chưa có ảnh vẫn hiển thị ảnh thay thế gọn gàng.

**Acceptance Scenarios**:

1. **Given** admin chọn tệp ảnh hợp lệ cho một món, **When** tải lên và lưu, **Then** ảnh được tối ưu kích thước và gắn đúng với món đó.
2. **Given** admin chọn tệp sai định dạng hoặc quá dung lượng cho phép, **When** tải lên, **Then** hệ thống từ chối và thông báo rõ bằng tiếng Việt.
3. **Given** một món chưa có ảnh hoặc đường dẫn ảnh bị lỗi, **When** hiển thị món ở trang khách hoặc admin, **Then** hệ thống hiển thị ảnh thay thế mặc định mà không làm vỡ bố cục.

---

### User Story 4 - Bảo vệ quyền chỉnh sửa, dữ liệu công khai và nhật ký (Priority: P2)

Khách hàng chỉ đọc được các danh mục đang bật và các món đang hiển thị; chỉ quản trị viên đang
hoạt động mới được thay đổi danh mục, món ăn hoặc hình ảnh, và mọi thay đổi đều được ghi nhật ký
đối soát.

**Why this priority**: Ngăn khách hàng hoặc người chưa đăng nhập sửa giá, sửa thực đơn hoặc làm lộ
các món nháp/đang ẩn.

**Independent Test**: Thử đọc các món bị ẩn hoặc gửi yêu cầu tạo/sửa/xóa danh mục và món từ phiên
khách hàng; xác nhận bị từ chối ở tầng bảo vệ dữ liệu; thực hiện thay đổi bằng admin và kiểm tra
bản ghi nhật ký tương ứng.

**Acceptance Scenarios**:

1. **Given** người dùng là khách hàng hoặc chưa đăng nhập, **When** truy vấn thực đơn công khai, **Then** chỉ nhận được danh mục đang hoạt động và món đang hiển thị.
2. **Given** người dùng không phải quản trị viên đang hoạt động, **When** cố tạo, sửa, bật/tắt hoặc xóa danh mục, món hoặc ảnh món, **Then** hệ thống từ chối ở tầng bảo vệ dữ liệu.
3. **Given** admin tạo, sửa, bật/tắt hoặc xóa danh mục/món thành công, **When** thao tác hoàn tất, **Then** hệ thống ghi lại một sự kiện nhật ký đối soát.

### Edge Cases

- Tên danh mục hoặc tên món có khoảng trắng thừa phải được cắt gọn khi lưu.
- Danh mục có món đang ở trạng thái "tạm hết" hoặc "đang ẩn" vẫn được coi là còn món liên kết và không cho xóa trực tiếp.
- Món đồ uống có 2 cỡ (`M` và `L`) phải yêu cầu cả 2 mức giá nguyên dương hợp lệ (cỡ `L` không nhỏ hơn 0).
- Khởi tạo dữ liệu ban đầu cho quán gồm đầy đủ 11 nhóm món thực tế của Ngô Chicken (`Gà rán`, `Cơm`, `Mỳ`, `Đồ ăn vặt`, `Combo`, `Trà`, `Sữa chua`, `Sữa tươi`, `Latte`, `Nước ngọt`, `Nước ép + Sinh tố`) để quán dùng được ngay.
- Mất kết nối khi tải hoặc lưu thực đơn phải hiển thị thông báo tiếng Việt kèm khả năng thử lại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cho phép quản trị viên tạo, sửa, sắp xếp thứ tự, bật/tắt và xóa danh mục thực đơn.
- **FR-002**: Hệ thống MUST chặn xóa danh mục nếu vẫn còn bất kỳ món ăn nào thuộc danh mục đó.
- **FR-003**: Hệ thống MUST cho phép quản trị viên tạo, sửa, sắp xếp thứ tự và xóa món ăn gắn với một danh mục tồn tại.
- **FR-004**: Giá món ăn MUST là số nguyên dương tính theo VNĐ; với món có biến thể kích cỡ (`M` / `L`), mỗi cỡ MUST có giá nguyên dương hợp lệ.
- **FR-005**: Hệ thống MUST tách biệt trạng thái hiển thị (hiện/ẩn khỏi thực đơn) và trạng thái còn bán (còn món/tạm hết) của từng món.
- **FR-006**: Món thuộc danh mục bị tắt, món bị ẩn hoặc món tạm hết MUST không thể được thêm vào đơn đặt món mới.
- **FR-007**: Hệ thống MUST hỗ trợ tải lên và thay thế ảnh món ăn từ tệp ảnh hợp lệ, từ chối tệp sai định dạng hoặc quá dung lượng, và hiển thị ảnh thay thế khi thiếu/lỗi ảnh.
- **FR-008**: Hình ảnh món ăn MUST được tối ưu kích thước để thực đơn khoảng 50 món vẫn tải nhanh và mượt trên điện thoại.
- **FR-009**: Dữ liệu đọc công khai cho khách hàng MUST chỉ bao gồm các danh mục đang hoạt động và các món đang bật hiển thị.
- **FR-010**: Chỉ quản trị viên đang hoạt động mới được tạo, sửa, bật/tắt, xóa danh mục/món hoặc tải/xóa ảnh món.
- **FR-011**: Mọi thao tác quản trị đối với danh mục và món ăn MUST ghi nhận một bản ghi nhật ký đối soát.
- **FR-012**: Hệ thống MUST cung cấp dữ liệu khởi tạo ban đầu khớp với thực đơn thực tế của quán Ngô Chicken (11 nhóm món, gồm cả các món đồ uống có cỡ M/L).
- **FR-013**: Feature này MUST không triển khai quản lý tồn kho nguyên liệu, công thức chế biến, topping/modifier phức tạp, mã khuyến mãi, coupon hoặc nhiều chi nhánh.

### Key Entities *(include if feature involves data)*

- **Category**: Nhóm món trong thực đơn, gồm định danh, tên nhóm, thứ tự hiển thị, trạng thái hoạt động và thời gian tạo/cập nhật.
- **Menu Item**: Món ăn hoặc đồ uống, gồm định danh, mã danh mục, tên món, mô tả ngắn, giá bán (VNĐ), danh sách cỡ tùy chọn (`M` / `L` với giá riêng cho đồ uống), đường dẫn ảnh, thứ tự hiển thị, trạng thái hiển thị, trạng thái còn bán và thời gian tạo/cập nhật.
- **Audit Event**: Bản ghi đối soát thao tác quản trị trên danh mục hoặc món ăn, gồm người thực hiện, vai trò (`admin`), hành động, đối tượng tác động, tóm tắt và thời gian.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% món đang bật và thuộc danh mục đang hoạt động hiển thị đúng nhóm, đúng giá và đúng thứ tự.
- **SC-002**: 100% món tạm hết, bị ẩn hoặc thuộc danh mục tắt không thể được chọn vào đơn mới.
- **SC-003**: 100% dữ liệu sai (giá không dương, thiếu danh mục, tệp ảnh không hợp lệ) và thao tác xóa danh mục còn món bị chặn với thông báo tiếng Việt rõ ràng.
- **SC-004**: 100% thao tác ghi danh mục, món ăn hoặc ảnh món từ người không phải admin đang hoạt động bị từ chối ở tầng bảo vệ dữ liệu.
- **SC-005**: Thực đơn khởi tạo đầy đủ ~50 món từ menu Ngô Chicken tải và thao tác mượt trên màn hình điện thoại từ 360 px.
- **SC-006**: 100% thao tác thay đổi danh mục và món ăn tạo ra đúng một bản ghi nhật ký đối soát.

## Assumptions

- Mỗi món thuộc đúng một danh mục chính.
- Đồ uống có cỡ `M` và `L` dùng giá riêng theo từng cỡ; các món đồ ăn và nước ngọt đóng lon dùng một mức giá cố định (những dòng menu cần chốt giá như "Đùi, Cánh, Má đùi" có giá khởi tạo hợp lý để admin chỉnh sửa trực tiếp khi cần).
- Giỏ hàng và trang duyệt thực đơn đầy đủ của khách hàng thuộc Feature 05 (`05-customer-menu-cart`); feature này tập trung vào dữ liệu thực đơn, màn hình quản trị thực đơn và mô hình đọc công khai an toàn.
