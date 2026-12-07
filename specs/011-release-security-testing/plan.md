# Implementation Plan: Kiểm thử Bảo mật, Tối ưu & Phát hành

**Branch**: `011-release-security-testing` | **Date**: 2026-12-05 | **Spec**: [spec.md](file:///D:/ngochicken/specs/011-release-security-testing/spec.md)

## Summary

Thực hiện rà soát toàn diện trước khi đưa website **Ngô Chicken QR Ordering** vào vận hành thực tế tại quán:
1. Kiểm chứng toàn bộ Firestore Security Rules (`npm run test:rules`), bao gồm quyền đọc/ghi của khách, nhân viên quản trị, tạo đơn tại bàn và điều chỉnh món.
2. Kiểm chứng toàn bộ static analysis (`tsc --noEmit`, `eslint .`), unit tests, component tests, và production build (`npm run verify`).
3. Rà soát `firebase.json`, `firestore.indexes.json`, `storage.rules` và lập tài liệu hướng dẫn triển khai + rollback (`specs/011-release-security-testing/release-checklist.md`).

## Constitution Check

- **I–V**: Đạt — mọi tính năng đều bám sát phạm vi gọi món tại bàn qua QR, tách lớp sạch, Firestore làm nguồn chân lý, bảo mật bằng Rules, giao diện tiếng Việt.

## Project Structure

```text
specs/011-release-security-testing/
├── spec.md
├── plan.md
├── tasks.md
└── release-checklist.md
```
