# Quickstart: Table and QR Management

## Local Setup & Seeding

1. Start Emulator Suite:
   ```powershell
   firebase emulators:start --only auth,firestore
   ```
2. Seed initial admin accounts and 8 restaurant tables (`Bàn 1`–`Bàn 8` with opaque `qrToken`s):
   ```powershell
   npm run seed:emulator
   ```
3. Run app:
   ```powershell
   npm run dev
   ```

## Automated Validation

```powershell
npm run verify
firebase emulators:exec --only auth,firestore "npm run test:rules"
```

## Manual Validation Scenarios

1. Sign in at `/staff/login` as `admin@ngochicken.local` / `Admin@123456`.
2. On `/admin/tables`, verify all 8 tables appear in the 2×4 layout above **Cửa ra vào**.
3. Click **Thêm bàn**, try entering `BAN-01` → blocked with duplicate-code error; enter `BAN-09` / `Bàn 9` → saved, appears in floor plan, and records an `auditEvents` doc.
4. Select `Bàn 1`, click **Mở thử giao diện khách** (`/?token=...`) → customer page shows `Bàn 1`.
5. Click **Tạm khóa bàn** on `Bàn 1`, refresh the customer tab → customer page shows inactive-table message.
6. Re-enable `Bàn 1`, click **Cấp lại mã QR** → old `/?token=...` link now shows invalid/revoked message; new link works.
7. Download PNG card and click **In tất cả mã QR** → QR card renders cleanly with `Ngô Chicken` + table name.
