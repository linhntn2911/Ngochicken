# Feature Specification: Kiểm thử Bảo mật, Tối ưu & Phát hành

**Feature Branch**: `011-release-security-testing`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Feature Brief 13: Release Security and Testing — Prove the complete website is secure, responsive, correct and deployable before restaurant use."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Kiểm chứng ma trận bảo mật Firestore & phân quyền (Priority: P1)

Quản trị viên và người phát triển kiểm chứng toàn bộ Firestore Security Rules (`users`, `tables`, `categories`, `menuItems`, `orders`, `statusEvents`, `orderIdempotency`, `auditEvents`) để đảm bảo không ai có thể đọc/sửa dữ liệu ngoài vai trò và quyền sở hữu của mình (bao gồm cả thao tác tạo đơn tại bàn và điều chỉnh món của admin).

**Why this priority**: Ngăn chặn rò rỉ dữ liệu, giả mạo đơn hàng, sửa giá hoặc leo thang quyền trước khi mở website cho khách tại quán quét QR.

**Independent Test**: Chạy `npm run test:rules` trên Firestore Emulator với bộ test bao phủ đầy đủ hành vi hợp lệ và từ chối truy cập trái phép.

**Acceptance Scenarios**:

1. **Given** bộ test trong `tests/rules/`, **When** chạy `npm run test:rules`, **Then** toàn bộ các ca kiểm thử đọc/ghi hợp lệ và từ chối truy cập trái phép (khách đọc đơn người khác, khách tự cập nhật trạng thái đơn, tài khoản bị khóa hoặc chưa kích hoạt ghi dữ liệu) đều đạt 100%.

---

### User Story 2 - Kiểm chứng toàn bộ luồng nghiệp vụ, tính toàn vẹn và build production (Priority: P2)

Người phát triển xác minh toàn bộ kiểm tra tĩnh (`tsc --noEmit`, `eslint .`), unit tests, component tests (QR bàn, thực đơn/giỏ hàng, đặt đơn idempotent, quản lý đơn, tạo/chỉnh sửa đơn tại bàn, thông báo, báo cáo doanh thu), và bản build production (`vite build`) đều thành công không có lỗi.

**Why this priority**: Đảm bảo mọi thay đổi tích hợp từ tính năng 01–12 vận hành trơn tru cùng nhau trước khi đưa lên môi trường thật.

**Independent Test**: Chạy `npm run verify` và kiểm tra đầu ra không lỗi type, lint, test, và bundle production sạch.

**Acceptance Scenarios**:

1. **Given** mã nguồn đầy đủ sau khi hoàn tất báo cáo doanh thu và quản lý đơn tại bàn, **When** chạy `npm run verify`, **Then** toàn bộ 26+ file test và build production đạt 100%, không chứa endpoint emulator hard-code trong bundle production khi `VITE_USE_EMULATORS=false`.

---

### User Story 3 - Cấu hình phát hành Firebase Hosting, Index & Checklist vận hành (Priority: P3)

Quản trị viên/người triển khai có đầy đủ cấu hình `firebase.json` (SPA rewrite, cache headers), `firestore.indexes.json`, kiểm tra biến môi trường production và tài liệu hướng dẫn triển khai + rollback (`release-checklist.md`).

**Why this priority**: Giúp quá trình deploy lên Firebase Hosting diễn ra an toàn, không lỗi 404 khi F5 route con và có phương án xử lý sự cố nhanh.

**Independent Test**: Kiểm tra cấu hình `firebase.json`, `firestore.indexes.json`, và quy trình kiểm thử end-to-end trước phát hành.

**Acceptance Scenarios**:

1. **Given** người dùng tải lại trang (F5) tại `/t/<qrToken>` hoặc `/admin/reports` trên Firebase Hosting, **When** Hosting xử lý request, **Then** rewrite về `/index.html` hoạt động đúng và không trả 404.
2. **Given** checklist triển khai trong `specs/011-release-security-testing/release-checklist.md`, **When** thực hiện theo từng bước, **Then** đội ngũ có thể cấu hình `.env.production`, deploy rules/indexes/hosting và kiểm tra luồng QR → Hoàn tất đơn → Báo cáo trước khi mở quán.

---

### Edge Cases

- Khi `VITE_USE_EMULATORS` không đặt hoặc `false`: app kết nối tới Firebase project thật và không cố nối `127.0.0.1:8080`.
- Kiểm tra không có thông tin bí mật (private key, service account JSON) bị commit hoặc đóng gói vào `dist/`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST vượt qua 100% kiểm tra bảo mật `npm run test:rules` trên tất cả collection (`users`, `tables`, `categories`, `menuItems`, `orders`, `statusEvents`, `orderIdempotency`, `auditEvents`).
- **FR-002**: Hệ thống MUST vượt qua 100% kiểm tra `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`).
- **FR-003**: Cấu hình `firebase.json` MUST có SPA rewrite (`"**" -> "/index.html"`) và trỏ đúng thư mục `dist`, `firestore.rules`, `firestore.indexes.json`.
- **FR-004**: Tài liệu `release-checklist.md` MUST cung cấp đầy đủ các bước kiểm tra môi trường, deploy rules/indexes/hosting, smoke test QR → Hoàn tất đơn → Báo cáo và hướng dẫn rollback bằng tiếng Việt.

## Success Criteria *(mandatory)*

- **SC-001**: `npm run verify` đạt 0 lỗi, 100% test pass.
- **SC-002**: `npm run test:rules` đạt 100% test pass.
- **SC-003**: `firebase.json` và `firestore.indexes.json` hợp lệ và sẵn sàng cho `firebase deploy`.
- **SC-004**: `release-checklist.md` đầy đủ quy trình deploy, kiểm tra và rollback.
