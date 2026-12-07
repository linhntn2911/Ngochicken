# Quickstart: Customer Order Tracking

## Local Validation

1. Ensure Emulator (`npm run emulators`), seed (`npm run seed:emulator`), and `npm run dev` are running.
2. Open Bàn 1 (`/?token=nc_qr_1a9e3b7c4d2f4e81a3c001`), place an order, and click **Theo dõi đơn hàng** (or **Đơn của tôi**).
3. In another tab (`/admin/orders`), confirm (`new → confirmed`) and complete (`confirmed → completed`) the order — or reject another order with a Vietnamese reason.
4. Verify the customer tracking view updates in realtime, survives page reload (`F5`), and a different incognito browser at the same table QR URL cannot see the order.

## Automated Validation

```powershell
npm run verify
npm run test:rules
```
