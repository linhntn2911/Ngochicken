# Quickstart: Customer Menu and Cart

## Local Validation

1. Ensure Emulator (`npm run emulators`) + seed (`npm run seed:emulator`) + `npm run dev` are running.
2. Open `/admin/tables`, select **Bàn 1**, and click **Mở thử giao diện khách** (`/?token=...`).
3. Verify:
   - Mobile viewport (`360px`) shows `Bàn 1`, 11 horizontal category chips, search bar, and Ngô Chicken items.
   - Add `Gà viên truyền thống` (`30.000đ`) and `Trà chanh` (`Size L` `15.000đ`) with note `"Ít đá"`.
   - Sticky bottom bar shows `2 món · 45.000đ`.
   - Reload page → cart restores `2 món · 45.000đ` with `"Ít đá"`.
   - In Admin (`/admin/menu`), mark `Gà viên truyền thống` as **Tạm hết** → customer cart flags the item and blocks continuing.

## Automated Validation

```powershell
npm run verify
```
