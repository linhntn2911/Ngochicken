# Quickstart: Menu Catalog Management

## Setup & Seeding

1. Ensure Emulator (`auth`, `firestore`, `storage`) is running:
   ```powershell
   firebase emulators:start --only auth,firestore,storage
   ```
2. Seed admin accounts, 8 tables, and Ngô Chicken's real 11-category menu (`database/init/menu.init.json`):
   ```powershell
   npm run seed:emulator
   ```
3. Run app (`npm run dev`), sign in at `/staff/login` (`admin@ngochicken.local` / `Admin@123456`), and open `/admin/menu`.

## Automated Validation

```powershell
npm run verify
firebase emulators:exec --only auth,firestore "npm run test:rules"
```

## Manual Validation Scenarios

1. Verify all 11 Ngô Chicken categories (`Gà rán`, `Cơm`, `Mỳ`, `Đồ ăn vặt`, `Combo`, `Trà`, `Sữa chua`, `Sữa tươi`, `Latte`, `Nước ngọt`, `Nước ép + Sinh tố`) and items appear in order.
2. Try deleting a category containing items → blocked with Vietnamese explanation.
3. Create a new item with price `0` → blocked; save with valid VND price → appears in category and writes an `auditEvents` doc.
4. Toggle an item to **Tạm hết** (`isAvailable: false`) and **Ẩn** (`isVisible: false`).
5. Upload a `.txt` file as item image → rejected; upload a `.jpg`/`.png` image → compressed and displayed; items without image show `/images/menu-placeholder.svg`.
