# Feature Specification: Website QR Ordering at Table

**Feature Branch**: `001-qr-table-ordering`

**Created**: 2026-12-01

**Status**: Epic — decomposed into independently deliverable feature briefs

**Input**: User description: "Xây dựng website Ngo Chicken cho khách quét QR theo bàn, xem thực đơn và đặt món tại quán; admin và bếp cùng sử dụng giao diện web. Không có giao hàng, GPS, tài xế, SMS/OTP, thanh toán online hoặc ứng dụng mobile riêng."


**Decomposition**: [Feature roadmap](feature-roadmap.md) — do not run implementation tasks on this epic.
## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khách quét QR và đặt món tại bàn (Priority: P1)

Khách quét mã QR tại bàn để mở đúng thực đơn, chọn món, điều chỉnh số lượng, thêm ghi chú và gửi
đơn mà không cần tạo tài khoản hoặc cài ứng dụng.

**Why this priority**: Đây là giá trị cốt lõi; nếu khách không đặt được món từ bàn thì các chức năng
còn lại không tạo ra giá trị vận hành.

**Independent Test**: Dùng QR của một bàn đang hoạt động, chọn ít nhất một món còn bán và gửi đơn;
kiểm tra mã đơn, tổng tiền, số bàn và trạng thái ban đầu.

**Acceptance Scenarios**:

1. **Given** bàn đang hoạt động và QR hợp lệ, **When** khách quét mã, **Then** website mở bằng tiếng Việt và hiển thị đúng số bàn cùng thực đơn đang bán.
2. **Given** khách đang xem thực đơn, **When** khách lọc theo danh mục hoặc tìm kiếm, **Then** chỉ các món phù hợp được hiển thị.
3. **Given** khách chọn món, **When** khách thêm vào giỏ và thay đổi số lượng, **Then** giỏ cập nhật đúng số lượng và tổng tạm tính.
4. **Given** giỏ có ít nhất một món hợp lệ, **When** khách gửi đơn, **Then** hệ thống tạo đúng một đơn cho bàn hiện tại và hiển thị xác nhận.
5. **Given** một món hết bán sau khi được thêm vào giỏ, **When** khách gửi đơn, **Then** hệ thống yêu cầu cập nhật giỏ và không đặt món đó.

---

### User Story 2 - Admin xử lý tiến độ đơn hàng (Priority: P1)

Admin dùng website để xem các đơn đã xác nhận theo thời gian phát sinh, đọc món và ghi chú, rồi
cập nhật tiến độ chế biến để khách biết trạng thái thực tế.

**Why this priority**: Đơn đã đặt phải được xử lý theo vòng đời rõ ràng từ lúc nhận đến khi hoàn
thành phục vụ.

**Independent Test**: Tạo một đơn, đăng nhập quyền admin, xác nhận rồi chuyển lần lượt qua đang
chuẩn bị, sẵn sàng và hoàn thành; kiểm tra mỗi bước hiển thị đúng cho khách và admin.

**Acceptance Scenarios**:

1. **Given** có đơn đã xác nhận, **When** admin mở danh sách/hàng đợi xử lý đơn, **Then** đơn hiển thị số bàn, thời gian, món, số lượng và ghi chú.
2. **Given** đơn đã xác nhận, **When** admin bắt đầu làm, **Then** trạng thái chuyển sang đang chuẩn bị và khách thấy trạng thái mới.
3. **Given** món đã làm xong, **When** admin đánh dấu sẵn sàng, **Then** đơn chuyển sang trạng thái chờ phục vụ.
4. **Given** đơn đã sẵn sàng, **When** admin đánh dấu hoàn thành, **Then** đơn rời danh sách đang xử lý nhưng vẫn có trong lịch sử.
5. **Given** người dùng không có quyền admin, **When** mở màn hình xử lý đơn, **Then** hệ thống từ chối truy cập.

---

### User Story 3 - Admin quản lý thực đơn (Priority: P1)

Admin quản lý danh mục, món, giá, hình ảnh, thứ tự hiển thị và trạng thái còn bán để khách chỉ đặt
được món nhà hàng đang phục vụ.

**Why this priority**: Thực đơn chính xác ngăn đơn sai giá, sai món và giảm xử lý thủ công.

**Independent Test**: Admin tạo danh mục và món, bật món để món xuất hiện cho khách, sau đó tắt món
và xác nhận khách không thể thêm món vào đơn mới.

**Acceptance Scenarios**:

1. **Given** admin đã đăng nhập, **When** tạo hoặc sửa danh mục hợp lệ, **Then** thay đổi xuất hiện đúng thứ tự trên thực đơn khách.
2. **Given** admin nhập đủ thông tin món, **When** lưu, **Then** món có đúng tên, giá, danh mục, hình ảnh và trạng thái bán.
3. **Given** món tạm hết, **When** admin tắt khả năng phục vụ, **Then** khách không thể thêm món đó vào đơn mới.
4. **Given** danh mục vẫn chứa món, **When** admin yêu cầu xóa, **Then** hệ thống chặn hoặc yêu cầu xử lý các món liên quan trước.
5. **Given** người dùng không có quyền admin, **When** cố thay đổi thực đơn, **Then** hệ thống từ chối.

---

### User Story 4 - Admin quản lý bàn, QR và đơn (Priority: P2)

Admin tạo bàn, lấy QR riêng cho từng bàn, theo dõi toàn bộ đơn, tìm kiếm hoặc lọc đơn, đồng thời
xác nhận hoặc từ chối đơn trước khi chuyển sang chế biến.

**Why this priority**: Chức năng này liên kết đúng khách với bàn và cho nhà hàng kiểm soát đơn trước
khi chế biến.

**Independent Test**: Tạo một bàn, dùng QR của bàn để gửi đơn, admin tìm đơn theo bàn, xác nhận và
kiểm tra đơn chuyển sang trạng thái sẵn sàng xử lý.

**Acceptance Scenarios**:

1. **Given** admin tạo bàn với mã duy nhất, **When** lưu thành công, **Then** hệ thống cung cấp QR nhận diện đúng bàn.
2. **Given** bàn bị khóa, **When** khách mở QR, **Then** khách nhận thông báo bàn chưa phục vụ và không thể gửi đơn.
3. **Given** có nhiều đơn, **When** admin lọc theo trạng thái, bàn hoặc khoảng ngày, **Then** chỉ đơn phù hợp được hiển thị.
4. **Given** một đơn mới, **When** admin xác nhận, **Then** đơn chuyển sang đã xác nhận để tiếp tục xử lý.
5. **Given** đơn cần từ chối, **When** admin nhập lý do và xác nhận, **Then** khách thấy trạng thái từ chối cùng lý do.

---

### User Story 5 - Khách theo dõi và đánh giá đơn (Priority: P2)

Khách theo dõi trạng thái các đơn trong phiên đặt món hiện tại. Khi đơn hoàn thành, khách có thể
gửi một đánh giá gồm số sao và nhận xét.

**Why this priority**: Theo dõi giảm việc hỏi nhân viên; đánh giá giúp nhà hàng cải thiện sau khi
quy trình đặt món cốt lõi hoạt động.

**Independent Test**: Khách đặt đơn, theo dõi các thay đổi, gửi đánh giá sau khi hoàn thành và không
thể gửi đánh giá lần hai.

**Acceptance Scenarios**:

1. **Given** khách vừa đặt đơn, **When** trạng thái được cập nhật, **Then** khách thấy trạng thái mới mà không tạo đơn khác.
2. **Given** khách đang trong phiên đặt món, **When** mở lịch sử, **Then** chỉ đơn thuộc phiên hiện tại được hiển thị.
3. **Given** đơn đã hoàn thành, **When** khách gửi số sao hợp lệ và nhận xét tùy chọn, **Then** đánh giá gắn đúng đơn.
4. **Given** đơn chưa hoàn thành hoặc đã được đánh giá, **When** khách gửi đánh giá, **Then** hệ thống từ chối và giải thích lý do.

---

### User Story 6 - Admin xem dashboard và báo cáo (Priority: P3)

Admin xem tổng quan đơn và doanh thu theo ngày, tuần, tháng hoặc khoảng ngày để theo dõi hoạt động
và nhận biết món bán chạy.

**Why this priority**: Báo cáo hỗ trợ quản lý nhưng không chặn việc đặt và xử lý đơn hằng ngày.

**Independent Test**: Tạo nhiều đơn ở các trạng thái, mở báo cáo và kiểm tra chỉ đơn hoàn thành được
tính vào doanh thu với tổng tiền và số món chính xác.

**Acceptance Scenarios**:

1. **Given** có đơn ở nhiều trạng thái, **When** admin xem doanh thu, **Then** chỉ đơn hoàn thành được tính.
2. **Given** admin chọn khoảng ngày, **When** báo cáo tải xong, **Then** tổng đơn, doanh thu, giá trị trung bình và món bán chạy đúng với khoảng chọn.
3. **Given** không có đơn hoàn thành, **When** admin mở báo cáo, **Then** hệ thống hiển thị không có dữ liệu thay vì số liệu sai.

### Edge Cases

- QR không tồn tại, bị thu hồi hoặc bị sửa phải báo rõ và không cho đặt món.
- Khách mất mạng khi gửi đơn phải biết đơn đã tạo hay chưa; thử lại không được tạo đơn trùng.
- Hai khách cùng bàn có thể đặt đơn riêng mà không ghi đè giỏ hoặc đơn của nhau.
- Giá hoặc trạng thái món thay đổi khi đang ở trong giỏ phải được kiểm tra lại trước khi gửi.
- Số lượng bằng không, âm hoặc vượt giới hạn hợp lý phải bị từ chối.
- Tổng tiền phải dựa trên dữ liệu món hiện hành, không dựa vào tổng do trình duyệt cung cấp.
- Hai nhân viên cập nhật gần như đồng thời không được làm đơn quay ngược trạng thái.
- Đơn từ chối phải có lý do; đơn hoàn thành hoặc từ chối không được quay lại đang xử lý.
- Ảnh món lỗi phải có ảnh thay thế và không phá bố cục.
- Phiên bị đóng hoặc mở lại không được để lộ đơn của khách khác cùng bàn.
- Màn hình điện thoại, máy tính bảng và máy tính phải dùng được đầy đủ thao tác chính.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cung cấp một website responsive dùng được trên điện thoại, máy tính bảng và máy tính.
- **FR-002**: Hệ thống MUST dùng tiếng Việt làm ngôn ngữ mặc định cho khách và admin.
- **FR-003**: Mỗi bàn MUST có mã duy nhất và QR mở đúng ngữ cảnh bàn đó.
- **FR-004**: Hệ thống MUST kiểm tra bàn tồn tại và đang hoạt động trước khi cho đặt món.
- **FR-005**: Khách MUST xem được danh mục, món, giá, mô tả, hình ảnh và trạng thái còn bán mà không cần đăng nhập.
- **FR-006**: Khách MUST có thể tìm kiếm món và lọc theo danh mục.
- **FR-007**: Khách MUST có thể thêm, xóa, đổi số lượng và nhập ghi chú món trong giỏ.
- **FR-008**: Hệ thống MUST hiển thị số bàn, món, số lượng và tổng tiền trước khi xác nhận.
- **FR-009**: Hệ thống MUST kiểm tra lại giá, trạng thái món và bàn tại thời điểm gửi đơn.
- **FR-010**: Một lần xác nhận hợp lệ MUST tạo đúng một đơn, kể cả khi khách thử lại sau lỗi mạng.
- **FR-011**: Đơn MUST lưu mã đơn, bàn, món, số lượng, giá lúc đặt, ghi chú, tổng tiền, trạng thái và thời gian.
- **FR-012**: Trạng thái ban đầu của đơn MUST là đơn mới.
- **FR-013**: Hệ thống MUST hỗ trợ đơn mới, đã xác nhận, đang chuẩn bị, sẵn sàng, hoàn thành và từ chối.
- **FR-014**: Hệ thống MUST chỉ cho phép chuyển trạng thái theo đúng thứ tự nghiệp vụ.
- **FR-015**: Mỗi thay đổi trạng thái MUST lưu người thực hiện, thời gian, trạng thái trước/sau và lý do khi có.
- **FR-016**: Khách MUST theo dõi được trạng thái và xem các đơn thuộc phiên hiện tại.
- **FR-017**: Khách MUST NOT xem được đơn của phiên khác, kể cả cùng bàn.
- **FR-018**: Admin MUST đăng nhập trước khi dùng chức năng nội bộ.
- **FR-019**: Hệ thống MUST kiểm soát quyền truy cập nội bộ theo vai trò admin.
- **FR-020**: Admin MUST tạo, sửa, sắp xếp, bật/tắt và xóa danh mục khi không vi phạm quan hệ với món.
- **FR-021**: Admin MUST tạo, sửa, bật/tắt món với tên, mô tả, giá, danh mục và hình ảnh.
- **FR-022**: Món hoặc danh mục bị tắt MUST không thể được thêm vào đơn mới.
- **FR-023**: Admin MUST tạo, sửa, bật/tắt bàn và xem hoặc tải QR từng bàn.
- **FR-024**: Admin MUST xem, tìm kiếm và lọc đơn theo mã, bàn, trạng thái và thời gian.
- **FR-025**: Admin MUST xác nhận hoặc từ chối đơn mới; từ chối MUST yêu cầu lý do.
- **FR-026**: Admin MUST xem realtime các đơn đang xử lý cùng món, số lượng, bàn và ghi chú.
- **FR-027**: Admin MUST chuyển đơn từ đã xác nhận sang đang chuẩn bị, sẵn sàng và hoàn thành.
- **FR-028**: Giao diện xử lý đơn của admin MUST sắp đơn theo thời gian và làm nổi bật đơn chờ lâu.
- **FR-029**: Khách MUST chỉ đánh giá một lần cho mỗi đơn đã hoàn thành.
- **FR-030**: Đánh giá MUST có số sao hợp lệ; nhận xét tùy chọn và có giới hạn rõ ràng.
- **FR-031**: Admin MUST xem tổng đơn, doanh thu, giá trị đơn trung bình và món bán chạy theo kỳ.
- **FR-032**: Doanh thu MUST chỉ tính các đơn hoàn thành.
- **FR-033**: Admin MUST tạo được thông báo trong website; khách MUST thấy số thông báo chưa đọc.
- **FR-034**: Hệ thống MUST hiển thị trạng thái tải, trống, thành công và lỗi bằng tiếng Việt dễ hiểu.
- **FR-035**: Hệ thống MUST ngăn người không đủ quyền truy cập hoặc thay đổi dữ liệu nội bộ.
- **FR-036**: Hệ thống MUST ghi nhận thay đổi thực đơn, bàn và trạng thái đơn để đối soát.
- **FR-037**: Hệ thống MUST không gồm giao hàng, địa chỉ giao, GPS, tài xế, SMS/OTP hoặc thanh toán online.
- **FR-038**: Hệ thống MUST không yêu cầu cài ứng dụng Android hoặc iOS.
- **FR-039**: Hệ thống MUST hỗ trợ tối thiểu 50 ảnh món mà thực đơn vẫn sử dụng tốt.
- **FR-040**: Hệ thống MUST bảo toàn lịch sử đơn và trạng thái sau khi hoàn thành.

### Key Entities *(include if feature involves data)*

- **User**: Người dùng nội bộ, gồm định danh, trạng thái và vai trò admin.
- **Table**: Bàn phục vụ, gồm mã duy nhất, tên/số bàn, trạng thái và QR.
- **Category**: Nhóm món, gồm tên, thứ tự hiển thị và trạng thái.
- **Menu Item**: Món ăn hoặc đồ uống, gồm tên, mô tả, giá, ảnh, danh mục và trạng thái bán.
- **Customer Session**: Phiên truy cập từ QR liên kết khách với bàn và giới hạn quyền xem đơn.
- **Cart**: Danh sách món tạm thời của một phiên trước khi gửi đơn.
- **Order**: Yêu cầu đặt món liên kết với bàn và phiên, chứa món, tổng tiền, trạng thái và thời gian.
- **Order Item**: Bản chụp món trong đơn, gồm tên, giá, số lượng và ghi chú lúc đặt.
- **Order Status Event**: Lần chuyển trạng thái, gồm trạng thái trước/sau, người thực hiện, thời gian và lý do.
- **Review**: Đánh giá gắn với đơn hoàn thành, gồm số sao, nhận xét và thời gian.
- **Notification**: Thông báo trong website, gồm nội dung, đối tượng, thời gian và trạng thái đã đọc.
- **Audit Event**: Nhật ký thao tác quản trị quan trọng để kiểm tra và đối soát.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Ít nhất 90% người thử lần đầu quét QR, chọn món và gửi đơn trong 3 phút mà không cần hướng dẫn trực tiếp.
- **SC-002**: 95% lượt mở thực đơn trên kết nối di động thông thường hiển thị nội dung dùng được trong 3 giây.
- **SC-003**: 100% đơn kiểm thử hiển thị đúng bàn, món, số lượng và tổng tiền cho khách và nhân viên.
- **SC-004**: Một thao tác gửi đơn chỉ tạo tối đa một đơn dù người dùng bấm hoặc thử lại.
- **SC-005**: 95% thay đổi trạng thái xuất hiện cho các bên trong 2 giây khi kết nối ổn định.
- **SC-006**: 100% chuyển trạng thái sai và thao tác không đủ quyền bị từ chối trong kiểm thử.
- **SC-007**: Admin nhận biết đơn mới, bàn, món và ghi chú trong 10 giây kể từ lúc khách gửi hoặc xác nhận đơn.
- **SC-008**: Báo cáo kiểm thử khớp 100% tổng giá trị đơn hoàn thành trong khoảng được chọn.
- **SC-009**: Website phục vụ ít nhất 100 lượt khách/ngày và 20 phiên đồng thời không gián đoạn đặt món.
- **SC-010**: Tất cả thao tác chính hoàn thành được trên điện thoại, máy tính bảng và máy tính, không che nút quan trọng.
- **SC-011**: 100% nội dung chính và thông báo nghiệp vụ dùng tiếng Việt dễ đọc, trừ tên riêng bắt buộc.
- **SC-012**: Không người thử nghiệm nào xem được đơn, màn hình hoặc thao tác ngoài quyền.

## Assumptions

- Hệ thống phục vụ một nhà hàng Ngo Chicken với một thực đơn dùng chung cho mọi bàn.
- Khách có điện thoại có camera, trình duyệt hiện đại và Internet.
- Khách không cần tài khoản; quyền xem đơn giới hạn trong phiên đặt món hiện tại.
- Admin có tài khoản nội bộ riêng, không dùng chung tài khoản nếu có nhiều quản lý.
- Thanh toán xử lý trực tiếp tại quán; website chỉ hiển thị tổng tiền.
- Nhà hàng dự kiến khoảng 100 lượt khách/ngày và khoảng 50 ảnh món.
- Website dùng địa chỉ miễn phí mặc định; tên miền riêng không thuộc MVP.
- Thông báo chỉ tồn tại trong website, không gửi SMS.
- Trò chuyện trực tiếp, loyalty, coupon, kho và POS không thuộc MVP.
- Nhà hàng chuẩn bị ảnh và nội dung thực đơn hợp pháp, chính xác.


