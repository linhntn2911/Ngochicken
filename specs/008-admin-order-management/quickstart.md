# Quickstart: Admin Order Management

## Local Validation

1. Ensure Emulator (`npm run emulators`), seed (`npm run seed:emulator`), and `npm run dev` are running.
2. Place a test order as a customer on **Bàn 1** (`/?token=nc_qr_1a9e3b7c4d2f4e81a3c001`).
3. Open `/staff/login`, sign in as `admin@ngochicken.local` (`Admin@123456`), and navigate to `/admin/orders`.
4. Verify:
   - The new order appears in the active queue with `Đơn mới` (`new`).
   - Clicking **Xác nhận** → **Đang chuẩn bị** → **Sẵn sàng** → **Hoàn tất** advances the order through `confirmed → preparing → ready → completed` and records `statusEvents` + `auditEvents`.
   - On another `new` order, clicking **Từ chối** without a reason is blocked; entering a Vietnamese reason transitions it to `rejected`.
   - Search by `NC-...`, filter by table/status/date range, and paginate historical orders.

## Automated Validation

```powershell
npm run verify
npm run test:rules
```
