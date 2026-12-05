# Feature Specification: Staff Authentication and Roles

**Feature Branch**: `003-staff-auth-roles`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Promote Feature Brief 02 (Staff Authentication and Roles): Allow only active admin staff to enter permitted admin web areas, with login, logout, protected routes, active admin profile, denial of unauthenticated/anonymous/disabled accounts, session restoration on refresh, and protection against self role-escalation."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin đăng nhập và đăng xuất an toàn (Priority: P1)

Quản trị viên của quán mở trang đăng nhập nội bộ, nhập thông tin tài khoản hợp lệ để vào khu vực
quản trị, và có thể đăng xuất bất cứ lúc nào khi không còn sử dụng thiết bị.

**Why this priority**: Mọi thao tác quản lý bàn, thực đơn và đơn hàng đều phải được bảo vệ bởi
danh tính quản trị viên đã xác thực; nếu chưa đăng nhập được thì không thể sử dụng các chức năng
quản trị tiếp theo.

**Independent Test**: Mở trang đăng nhập nội bộ, thử đăng nhập sai thông tin để kiểm tra thông báo
lỗi tiếng Việt, sau đó đăng nhập bằng tài khoản quản trị đang hoạt động, xác nhận vào được khu vực
quản trị rồi đăng xuất thành công.

**Acceptance Scenarios**:

1. **Given** quản trị viên chưa đăng nhập, **When** mở trang đăng nhập nội bộ và gửi email cùng mật khẩu của tài khoản quản trị đang hoạt động, **Then** hệ thống hiển thị trạng thái đang xử lý rồi chuyển vào trang quản trị.
2. **Given** quản trị viên nhập sai email, sai mật khẩu hoặc bỏ trống trường bắt buộc, **When** gửi biểu mẫu đăng nhập, **Then** hệ thống giữ nguyên trang đăng nhập và hiển thị thông báo tiếng Việt dễ hiểu mà không tiết lộ tài khoản nào tồn tại hay không.
3. **Given** quản trị viên đang ở trong khu vực quản trị, **When** chọn đăng xuất, **Then** phiên làm việc kết thúc, người dùng được đưa về trang đăng nhập và không thể quay lại màn hình quản trị nếu chưa đăng nhập lại.

---

### User Story 2 - Bảo vệ khu vực quản trị khỏi truy cập trái phép (Priority: P1)

Người chưa đăng nhập, khách hàng đang gọi món hoặc tài khoản đã bị vô hiệu hóa không được truy
cập các màn hình quản trị hay thực hiện thao tác dữ liệu nội bộ; quản trị viên đã đăng nhập khi
tải lại trình duyệt phải giữ được phiên mà không làm lộ nội dung quản trị trước khi kiểm tra quyền xong.

**Why this priority**: Ẩn đường dẫn trên giao diện không phải là bảo mật; hệ thống phải chặn cả
truy cập màn hình lẫn thao tác dữ liệu từ người không có quyền.

**Independent Test**: Thử mở trực tiếp đường dẫn quản trị khi chưa đăng nhập, khi đang ở phiên khách
hàng và khi dùng tài khoản quản trị bị khóa; sau đó đăng nhập tài khoản hợp lệ, mở một trang quản
trị và tải lại trình duyệt để kiểm tra trạng thái chờ và khôi phục phiên.

**Acceptance Scenarios**:

1. **Given** người dùng chưa đăng nhập hoặc đang dùng phiên khách gọi món, **When** mở trực tiếp một đường dẫn quản trị, **Then** hệ thống chuyển hướng về trang đăng nhập hoặc từ chối truy cập mà không hiển thị nội dung quản trị.
2. **Given** một tài khoản quản trị đang ở trạng thái bị vô hiệu hóa, **When** người dùng đăng nhập bằng tài khoản đó, **Then** hệ thống từ chối cấp quyền vào khu vực quản trị và hiển thị thông báo tiếng Việt rõ ràng.
3. **Given** quản trị viên đã đăng nhập và đang ở một trang quản trị, **When** tải lại trình duyệt, **Then** hệ thống hiển thị trạng thái đang kiểm tra phiên trước rồi mới hiển thị lại đúng trang quản trị.
4. **Given** người dùng không phải quản trị viên đang hoạt động, **When** tìm cách đọc hoặc thay đổi dữ liệu thuộc quyền quản trị, **Then** hệ thống từ chối thao tác ở tầng bảo vệ dữ liệu.

---

### User Story 3 - Bảo vệ tính toàn vẹn vai trò quản trị (Priority: P2)

Hồ sơ nhân sự nội bộ lưu trạng thái hoạt động và vai trò quản trị; bản thân tài khoản người dùng
không thể tự ý thay đổi vai trò hoặc tự kích hoạt lại trạng thái của chính mình.

**Why this priority**: Ngăn chặn việc người dùng tự nâng quyền hoặc tự mở khóa tài khoản nếu không
có quy trình quản trị hợp lệ.

**Independent Test**: Đăng nhập bằng một tài khoản quản trị hoặc phiên khách bất kỳ và thử gửi yêu
cầu tự sửa trường vai trò hoặc trạng thái hoạt động trên hồ sơ của chính mình; xác nhận yêu cầu bị
từ chối.

**Acceptance Scenarios**:

1. **Given** người dùng đã xác thực, **When** cố gắng tự thay đổi vai trò hoặc trạng thái kích hoạt trong hồ sơ cá nhân, **Then** hệ thống từ chối thay đổi.
2. **Given** quản trị viên đang hoạt động, **When** xem thông tin phiên làm việc hiện tại, **Then** hệ thống hiển thị đúng tên hiển thị và vai trò quản trị của tài khoản đó.

### Edge Cases

- Tải lại trang đăng nhập khi đã có phiên quản trị hợp lệ phải đưa thẳng vào khu vực quản trị thay vì bắt đăng nhập lại.
- Mở khu vực quản trị sau khi tài khoản vừa bị vô hiệu hóa ở nơi khác phải thu hồi quyền truy cập ngay trong lần kiểm tra kế tiếp.
- Mất kết nối tạm thời khi đang đăng nhập hoặc kiểm tra phiên phải hiển thị thông báo tiếng Việt an toàn và cho phép thử lại.
- Đường dẫn khách hàng công khai vẫn hoạt động bình thường cho khách quét QR mà không yêu cầu đăng nhập tài khoản.
- Nhập khoảng trắng thừa ở đầu hoặc cuối email khi đăng nhập phải được xử lý gọn trước khi kiểm tra.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cung cấp trang đăng nhập dành riêng cho quản trị viên với giao diện tiếng Việt, hỗ trợ điều hướng bàn phím và trạng thái đang xử lý.
- **FR-002**: Hệ thống MUST chỉ cho phép tài khoản có hồ sơ nhân sự ở trạng thái đang hoạt động và mang vai trò `admin` truy cập khu vực quản trị.
- **FR-003**: Hệ thống MUST từ chối truy cập khu vực quản trị đối với người chưa đăng nhập, phiên khách hàng và tài khoản đã bị vô hiệu hóa.
- **FR-004**: Hệ thống MUST chặn hiển thị nội dung quản trị trong khi đang khôi phục hoặc kiểm tra phiên làm việc sau khi tải lại trang.
- **FR-005**: Hệ thống MUST hỗ trợ đăng xuất và xóa bỏ trạng thái truy cập quản trị trên trình duyệt ngay sau khi đăng xuất.
- **FR-006**: Hệ thống MUST hiển thị thông báo lỗi tiếng Việt thân thiện khi sai thông tin đăng nhập, thiếu dữ liệu đầu vào hoặc mất kết nối, và MUST NOT làm lộ chi tiết kỹ thuật hay gợi ý tài khoản nào tồn tại.
- **FR-007**: Hệ thống MUST kiểm soát quyền truy cập dữ liệu nội bộ tại tầng quy tắc bảo mật dữ liệu, độc lập với việc ẩn/hiện đường dẫn trên giao diện.
- **FR-008**: Hệ thống MUST ngăn mọi tài khoản tự thay đổi vai trò hoặc trạng thái kích hoạt của chính mình.
- **FR-009**: Hệ thống MUST cho phép quản trị viên đang hoạt động xem được hồ sơ cơ bản của chính mình (tên hiển thị, email, vai trò, trạng thái).
- **FR-010**: Hệ thống MUST giữ nguyên khả năng truy cập không cần đăng nhập cho các đường dẫn gọi món của khách hàng.
- **FR-011**: Feature này MUST không triển khai đăng ký tài khoản khách hàng, đăng nhập SMS/OTP, đăng nhập mạng xã hội hoặc màn hình quản lý danh sách tài khoản nhân viên.
- **FR-012**: Hệ thống MUST có bộ kiểm tra tự động xác minh khả năng cô lập quyền giữa khách chưa đăng nhập, phiên khách hàng, tài khoản bị khóa và quản trị viên hợp lệ.

### Key Entities *(include if feature involves data)*

- **Admin Profile**: Hồ sơ quản trị viên nội bộ, gồm mã định danh, tên hiển thị, email chuẩn hóa, vai trò (`admin`), trạng thái hoạt động (`isActive`) và dấu thời gian tạo/cập nhật.
- **Staff Session**: Phiên đăng nhập hiện tại của quản trị viên trên trình duyệt, dùng để xác định danh tính và khôi phục quyền truy cập hợp lệ khi tải lại trang.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% quản trị viên có tài khoản hợp lệ và đang hoạt động đăng nhập thành công và vào được khu vực quản trị trong vòng 5 giây trên kết nối thông thường.
- **SC-002**: 100% lượt truy cập trái phép vào đường dẫn hoặc dữ liệu quản trị (chưa đăng nhập, phiên khách hàng, tài khoản bị khóa) bị từ chối trong kiểm thử.
- **SC-003**: 0% nội dung quản trị bị nhấp nháy hoặc hiển thị sớm khi tải lại một trang quản trị trước lúc hoàn tất xác minh phiên.
- **SC-004**: 100% thao tác tự sửa vai trò hoặc trạng thái kích hoạt bởi chính tài khoản người dùng bị từ chối ở tầng bảo vệ dữ liệu.
- **SC-005**: 100% thông báo lỗi đăng nhập và kiểm tra phiên hiển thị bằng tiếng Việt dễ hiểu, không lộ chi tiết nội bộ.
- **SC-006**: Đường dẫn công khai của khách hàng tiếp tục mở được bình thường mà không yêu cầu đăng nhập.

## Assumptions

- Tài khoản quản trị viên ban đầu được tạo sẵn qua quy trình quản trị hệ thống hoặc dữ liệu khởi tạo cục bộ; chưa cần màn hình tạo/sửa tài khoản nhân viên trong feature này.
- Quán ăn chỉ có một vai trò nội bộ là `admin` theo Constitution v2.0.0.
- Khách hàng gọi món tại bàn không đăng nhập tài khoản; nếu có định danh phiên khách thì phiên đó không bao giờ được coi là quản trị viên.
- Các quy tắc bảo mật dữ liệu sẽ được kiểm thử trên môi trường giả lập cục bộ trước khi áp dụng lên dữ liệu thật.
