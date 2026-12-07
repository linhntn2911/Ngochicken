# Checklist Phát hành & Bảo mật · Ngô Chicken QR Ordering

## 1. Kiểm tra trước khi Deploy

- [ ] Chạy `npm run verify` (`tsc --noEmit && eslint . && vitest run && vite build`) → 0 lỗi.
- [ ] Chạy `npm run test:rules` (khi emulator đang chạy) → 100% test bảo mật `firestore.rules` pass.
- [ ] Kiểm tra `.env.production` (hoặc biến môi trường build):
  - `VITE_USE_EMULATORS=false` (hoặc không đặt).
  - Đầy đủ `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
  - Không chứa service account private key hay thông tin nhạy cảm trong `src/` hoặc `dist/`.

## 2. Cấu hình Firebase Project Production

1. Bật **Firebase Authentication**:
   - Email/Password (cho tài khoản Quản trị viên).
   - Anonymous Auth (cho khách quét QR gọi món tại bàn).
2. Tạo tài khoản Admin trong Firebase Auth và tạo document `users/{uid}` trong Firestore với:
   ```json
   {
     "email": "admin@ngochicken.vn",
     "displayName": "Chủ quán Ngô Chicken",
     "role": "admin",
     "isActive": true
   }
   ```
3. Thiết lập **Budget Alerts** trong Google Cloud / Firebase Console (Spark/Blaze) để cảnh báo khi lượng đọc/ghi tăng bất thường.

## 3. Deploy lên Firebase Hosting & Firestore

```bash
npm run build
firebase deploy --only firestore:rules,firestore:indexes,storage,hosting
```

## 4. Smoke Test sau Deploy (QR → Hoàn tất → Báo cáo)

1. Đăng nhập `/staff/login` bằng tài khoản Admin thật → vào `/admin/tables`, tạo/kiểm tra bàn và tải/in mã QR.
2. Dùng điện thoại quét QR `/t/<qrToken>` → thêm món (có size M/L, ghi chú) → đặt đơn → nhận mã đơn `NC-...`.
3. Kiểm tra trang Admin:
   - Chuông & trang `/admin/notifications` nhận đơn mới, đánh dấu đã xem và tải lại trang vẫn giữ trạng thái đã xem.
   - Trên `/admin/tables` hoặc `/admin/orders`, bấm **Xác nhận đơn**, thử **Thêm / bớt món**, rồi bấm **Hoàn tất đơn**.
4. Mở `/admin/reports` → kiểm tra **Tổng doanh thu**, **Top món bán chạy**, **Doanh thu theo ngày** khớp 100% với đơn vừa hoàn tất (và không tính đơn đã từ chối).
5. Thử F5 trực tiếp tại `/admin/reports` và `/t/<qrToken>` → không bị 404.

## 5. Hướng dẫn Rollback nhanh

- **Giao diện (Hosting)**: vào **Firebase Console → Hosting → Release history**, chọn bản phát hành ổn định trước đó và bấm **Rollback**.
- **Security Rules**: kiểm tra lại commit ổn định của `firestore.rules` và chạy `firebase deploy --only firestore:rules`.
