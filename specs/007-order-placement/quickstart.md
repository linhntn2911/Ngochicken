# Quickstart: Order Placement

## Local Validation

1. Ensure Emulator (`npm run emulators`) + seed (`npm run seed:emulator`) + `npm run dev` are running.
2. Open `/admin/tables`, select **Bàn 1**, and click **Mở thử giao diện khách** (`/?token=...`).
3. Add `Gà viên truyền thống` (`30.000đ`) and `Trà chanh` (`Size L`, `15.000đ`, note `"Ít đá"`).
4. Open **Xem giỏ & Đặt món** and click **Gửi đơn đặt món**.
5. Verify:
   - Confirmation screen displays `orderCode` (`NC-...`), `Bàn 1`, items, total `45.000đ`, and status `Đơn mới`.
   - Cart is cleared (`0 món`).
   - In Firestore Emulator UI (`http://127.0.0.1:4000/firestore`), `orders/{orderId}` and `orders/{orderId}/statusEvents/{eventId}` exist.

## Automated Validation

```powershell
npm run verify
firebase emulators:exec --only auth,firestore "npm run test:rules"
```
