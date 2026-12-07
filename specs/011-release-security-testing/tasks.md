---

description: "Task list for Release Security and Testing (011-release-security-testing)"
---

# Tasks: Kiểm thử Bảo mật, Tối ưu & Phát hành

**Input**: Design documents from `/specs/011-release-security-testing/`

## Phase 1: Security Rules & Config Verification

- [ ] T001 Kiểm tra `firebase.json` (SPA rewrite `** -> /index.html`, security headers), `firestore.indexes.json`, `storage.rules`
- [ ] T002 Chạy `npm run test:rules` xác nhận toàn bộ 9 test bảo mật trên `orders`, `statusEvents`, `orderIdempotency`, `tables`, `auditEvents`, `categories`, `menuItems`, `users` đều pass

## Phase 2: Full Application Verification

- [ ] T003 Chạy `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`) xác nhận 0 lỗi, 100% unit + component tests pass và production bundle build sạch

## Phase 3: Release Checklist & Rollback Guide

- [ ] T004 Viết tài liệu hướng dẫn triển khai & rollback tiếng Việt tại `specs/011-release-security-testing/release-checklist.md`
