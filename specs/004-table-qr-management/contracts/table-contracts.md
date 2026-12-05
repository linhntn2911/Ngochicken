# Table & QR Contracts

## Public QR Entry Contract

- **URL format**: `${origin}/?token=${qrToken}`
- **Validation outcomes**:
  - Valid active table → displays table name badge in `PublicLayout` and ready state for menu/ordering.
  - Inactive table → displays Vietnamese message (*"Bàn này hiện chưa mở phục vụ. Vui lòng liên hệ nhân viên quán."*) and blocks ordering.
  - Invalid/revoked token → displays Vietnamese message (*"Mã QR không hợp lệ hoặc đã được thay thế. Vui lòng quét lại mã mới trên bàn."*) and blocks ordering.

## Repository Interface (`TableRepository`)

```ts
export interface TableRepository {
  subscribeTables(
    onData: (tables: DiningTable[]) => void,
    onError: (error: FoundationError) => void,
  ): () => void;
  createTable(input: TableFormInput, actorUid: string): Promise<DiningTable>;
  updateTable(tableId: string, input: TableFormInput, actorUid: string): Promise<void>;
  toggleTableActive(tableId: string, isActive: boolean, actorUid: string): Promise<void>;
  rotateQrToken(tableId: string, actorUid: string): Promise<string>;
  resolveTableByToken(token: string): Promise<PublicTableResolution>;
}
```

## Error Codes

- `TABLE_DUPLICATE_CODE`: Mã bàn đã tồn tại (field-level message on `code`).
- `TABLE_VALIDATION_ERROR`: Tên, mã bàn hoặc vị trí không hợp lệ.
- `TABLE_NOT_FOUND`: Không tìm thấy bàn.
- `TABLE_ACCESS_DENIED`: Không đủ quyền quản trị.
- `TABLE_NETWORK_ERROR`: Lỗi kết nối khi tải/lưu bàn.

## Firestore Security Rules Invariants

- `tables/{tableId}`:
  - `read`: public allowed (contains no sensitive staff/customer data).
  - `create`, `update`, `delete`: `isActiveAdmin()` only.
- `auditEvents/{eventId}`:
  - `read`: `isActiveAdmin()` only.
  - `create`: `isActiveAdmin() && request.resource.data.actorUid == request.auth.uid && request.resource.data.actorRole == 'admin'`.
  - `update`, `delete`: `false` (immutable append-only audit log).
