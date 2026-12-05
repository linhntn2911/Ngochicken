# Design System & UI Guidelines: Ngô Chicken

Tài liệu thiết kế giao diện dành riêng cho website gọi món tại bàn **Ngô Chicken**, trích xuất trực tiếp từ bộ nhận diện và thực đơn thực tế của quán. Mục tiêu là tạo ra giao diện **gần gũi, mộc mạc, đúng chất quán ăn Việt Nam**, thao tác nhanh trên điện thoại và **tránh hoàn toàn cảm giác "giao diện do AI tạo"** (màu tím/xanh neon, gradient bóng bẩy, chữ sáo rỗng, hiệu ứng thừa).

---

## 1. Tinh thần thiết kế ("Không mùi AI")

- **Thật & Thực dụng**: Lấy cảm hứng từ chính tờ menu giấy nền kem – chữ xanh rêu của Ngô Chicken. Khách quét QR là thấy ngay bàn nào, nhóm món nào, giá bao nhiêu và nút `+` để gọi món.
- **Không hiệu ứng phô trương**: Không dùng `glassmorphism` (nền mờ kính), không dùng gradient cầu vồng/tím-xanh, không dùng đổ bóng dày (`box-shadow` nặng), không animation bay nhảy khi cuộn trang.
- **Ưu tiên ngón tay trên điện thoại**: Mọi nút bấm chính (chọn danh mục, `+`, `-`, chọn size `M / L`, gửi đơn) có vùng chạm tối thiểu `44×44 px`.
- **100% Tiếng Việt tự nhiên**: Dùng ngôn ngữ bình dân, rõ ràng của quán ăn Việt (ví dụ: *"Bàn 05"*, *"Thêm vào giỏ"*, *"Tạm hết"*, *"Ghi chú cho quán (ít đá, không cay...)"*), không chêm tiếng Anh sáo rỗng.

---

## 2. Bảng màu thương hiệu (lấy từ menu Ngô Chicken)

Mapping trực tiếp vào CSS custom properties trong `src/core/theme/tokens.css`:

| Vai trò | Token gợi ý | Mã màu | Nguồn từ menu thực tế |
|---|---|---|---|
| **Nền chính (giấy kem ấm)** | `--color-bg` | `#FAF5EC` | Nền giấy kem nhẹ của tờ menu đồ ăn |
| **Bề mặt thẻ / ô nhập** | `--color-surface` | `#FFFFFF` | Khung nền trắng của bảng giá đồ uống |
| **Bề mặt phụ / hover nhẹ** | `--color-surface-alt` | `#F2EBE0` | Tông kem đậm hơn nhẹ để phân tách vùng |
| **Chủ đạo (Xanh rêu Ngô Chicken)** | `--color-brand` | `#6B8E3D` | Màu xanh lá rêu ở logo, nhãn danh mục và hotline |
| **Chủ đạo nhấn / hover** | `--color-brand-strong` | `#53712C` | Tông rêu đậm để đảm bảo độ tương phản chữ trắng |
| **Nhấn phụ (Vàng gà rán)** | `--color-accent` | `#D4842A` | Tông vàng nâu giòn của món gà rán, dùng cho badge nổi bật / chờ lâu |
| **Chữ chính (Nâu than ấm)** | `--color-text` | `#2A241E` | Dễ đọc hơn `#000000` trên nền kem |
| **Chữ phụ / mô tả** | `--color-text-muted` | `#665E52` | Dùng cho ghi chú món, số lượng, nhãn phụ |
| **Viền thẻ / đường kẻ** | `--color-border` | `#DCE3CE` | Viền xanh rêu mảnh bao quanh các khung Combo / Đồ uống |
| **Thành công** | `--color-success` | `#3B7A3E` | Trạng thái hoàn thành / đã xác nhận |
| **Cảnh báo** | `--color-warning` | `#C97A16` | Đơn chờ lâu / món sắp hết |
| **Lỗi / Từ chối / Hết món** | `--color-danger` | `#C2412D` | Màu đỏ tương ớt cho báo lỗi, hủy, hết bán |
| **Focus ring bàn phím** | `--color-focus` | `#2F5E1E` | Viền focus `2px solid` rõ ràng khi dùng Tab |

---

## 3. Typography & Hiển thị giá tiền

- **Font chữ**: Self-hosted `Be Vietnam Pro` (hoặc `Inter` hỗ trợ đầy đủ dấu tiếng Việt) trong `public/fonts/`, fallback `system-ui, -apple-system, sans-serif`.
- **Không dùng font viết tay / brush** cho danh sách món hay nút bấm để đảm bảo đọc nhanh trên màn hình nhỏ `360 px`.
- **Cỡ chữ & nhịp đọc**:
  - Tiêu đề trang / tên quán: `20px–22px`, `font-weight: 700`
  - Tên danh mục: `16px–18px`, `font-weight: 700`
  - Tên món: `15px`, `font-weight: 600`
  - Giá tiền & mô tả: `14px`–`15px`
- **Quy tắc hiển thị giá**:
  - Bật `font-variant-numeric: tabular-nums` để cột giá thẳng hàng.
  - Format thống nhất tiếng Việt: `30.000đ` (hoặc `30k` nếu giữ đúng phong cách bảng giá ngắn gọn của quán — chọn 1 kiểu nhất quán toàn app, khuyên dùng `30.000đ` cho giỏ hàng/hóa đơn và `30k` hoặc `30.000đ` trên thẻ món).

---

## 4. Hình khối, Khoảng cách & Bố cục

- **Bo góc vừa phải**: `6px` cho chip/nút nhỏ, `10px` cho thẻ món và khung nội dung, `999px` chỉ cho badge trạng thái nhỏ.
- **Đổ bóng tối giản**: Ưu tiên viền `1px solid var(--color-border)` thay cho `box-shadow`. Chỉ dùng bóng nhẹ `0 2px 8px rgba(42, 36, 30, 0.08)` cho thanh giỏ hàng dính đáy màn hình hoặc modal/bottom-sheet.
- **Khoảng cách chuẩn**: `4px`, `8px`, `12px`, `16px`, `24px`.

### 4.1. Giao diện Khách hàng (Mobile-first `360px+`)

1. **Header gọn 1 dòng** (`56px`):
   - Trái: Biểu tượng/tên **Ngô Chicken** + badge số bàn (vd: `Bàn 05`).
   - Phải: Nút **Đơn của tôi** (khi đã có đơn trong phiên) + biểu tượng thông báo.
   - *Không đặt banner quảng cáo lớn đẩy thực đơn xuống dưới.*
2. **Thanh tìm kiếm & Danh mục dính nhẹ**:
   - Ô tìm món đơn giản (*"Tìm gà rán, trà sữa..."*).
   - Dải tab danh mục cuộn ngang, active tô nền xanh rêu `#6B8E3D` chữ trắng.
3. **Thẻ món ăn / đồ uống (Dạng danh sách ngang tiết kiệm chiều cao)**:
   - Trái: Ảnh món vuông `72×72 px` (bo `8px`, có ảnh dự phòng nếu lỗi/chưa có ảnh).
   - Giữa: Tên món, mô tả ngắn (nếu có), giá (hoặc `M 25k · L 30k` với đồ uống).
   - Phải: Nút `+ Thêm` (hoặc bộ đếm `- 1 +` khi món đã ở trong giỏ). Với món có size `M / L`, chạm vào sẽ hiện chọn nhanh `Size M` / `Size L` + ghi chú (ít đá, không cay...).
4. **Thanh giỏ hàng cố định đáy màn hình**:
   - Nền xanh rêu `#6B8E3D`, hiện số món + tổng tiền + nút **Xem giỏ & Đặt món**.

### 4.2. Giao diện Admin (Tablet & Desktop `768px+`)

- **Bố cục 2 phần rõ ràng**: Sidebar trái (hoặc top nav trên tablet) gồm: *Đơn hàng*, *Thực đơn*, *Bàn & QR*, *Thông báo*, *Báo cáo*.
- **Màn hình xử lý đơn (gộp luồng xác nhận + chế biến)**:
  - Các tab lọc nhanh: `Đơn mới`, `Đã xác nhận`, `Đang làm`, `Sẵn sàng`, `Lịch sử`.
  - Thẻ đơn hiển thị to, rõ: **Số bàn**, **Mã đơn**, **Thời gian chờ** (tô màu vàng cam `--color-warning` nếu chờ lâu), danh sách **Món + Size + Số lượng + Ghi chú** nổi bật để người đứng bếp/quầy nhìn lướt là làm được ngay.
  - Nút hành động một chạm theo đúng thứ tự trạng thái (`Xác nhận` / `Từ chối`, `Bắt đầu làm`, `Báo sẵn sàng`, `Hoàn thành`).

---

## 5. Dữ liệu thực đơn tham chiếu (từ 2 ảnh menu gốc)

Ghi nhận cấu trúc thực tế để chuẩn bị cho `database/init/` ở các feature sau:

- **Nhóm Đồ ăn** (giá đơn cố định):
  1. **Gà rán** (7 món: Gà viên truyền thống `30k`, Gà sốt kem hành `35k`, Gà sốt phô mai cay `35k`, Gà sốt cay ngọt Hàn Quốc `35k`, Gà sốt mù tạt mật ong `35k`, Gà viên mix vị `35k`, Cánh gà nướng `30k` — lưu ý dòng *Đùi, Cánh, Má đùi* trên menu cần chốt giá hoặc làm lựa chọn phần gà).
  2. **Cơm** (6 món: `25k–55k`).
  3. **Mỳ** (6 món: Mỳ ý bò bằm `35k`, Mỳ cay rau nấm/xúc xích/bò/hải sản/thập cẩm `25k–50k`).
  4. **Đồ ăn vặt** (10 món: `10k–30k`).
  5. **Combo & Combo đặt lớp** (10 combo: `30k–200k`).
- **Nhóm Đồ uống**:
  6. **Trà** (12 món — có **2 size M / L**, từ `10k/15k` đến `30k/35k`).
  7. **Sữa chua** (6 món — có **2 size M / L**, `20k/25k` đến `25k/30k`).
  8. **Sữa tươi** (4 món — có **2 size M / L**, `25k/30k`).
  9. **Latte** (5 món — có **2 size M / L**, `25k/30k` đến `30k/35k`).
  10. **Nước ngọt** (3 món: Coca, Pepsi, 7UP — 1 giá `12k`).
  11. **Nước ép + Sinh tố** (5 món — có **2 size M / L**, `25k/30k`).

> **Lưu ý kỹ thuật cho Feature 04 & 05**: Đồ uống có 2 kích cỡ `M` và `L` nên mô hình `MenuItem` sau này cần hỗ trợ giá theo biến thể/size (hoặc trường `variants: [{ label: "M" | "L", price: number }]`), còn trên menu in có mục "Giao hàng tận nơi" nhưng website vẫn tuân thủ Constitution **chỉ đặt món tại bàn qua QR**.

---

## 6. Checklist chống "giao diện AI" khi code

- [ ] Không dùng màu tím, xanh cyan neon, hoặc gradient nhiều màu trên nút/nền.
- [ ] Không dùng `backdrop-filter: blur()` kiểu glassmorphism cho thẻ sản phẩm.
- [ ] Không chèn emoji trang trí vào tiêu đề hoặc nút bấm (dùng icon nét mảnh đồng nhất hoặc chữ thuần tiếng Việt).
- [ ] Không dùng câu chữ chung chung kiểu *"Khám phá trải nghiệm ẩm thực tuyệt vời"*; thay bằng thông tin thực tế (*"Ngô Chicken · Bàn 05"*, *"Chọn món"*, *"Đơn của bạn"*).
- [ ] Mọi trang đều giữ đúng bảng màu `#FAF5EC` / `#FFFFFF` / `#6B8E3D` / `#2A241E` từ bộ token.
