# 12. 会計連携API設計 Stripe Style

## accounting_export object
```json
{
  "id": "accexp_202605_001",
  "object": "accounting_export",
  "provider": "yayoi",
  "format": "yayoi_journal_csv_27",
  "status": "requires_review",
  "period_start": "2026-05-01",
  "period_end": "2026-05-31",
  "line_count": 18,
  "error_count": 2,
  "metadata": {},
  "created": 1770000000
}
```

## API Endpoints
```http
GET    /v1/accounting_mappings
POST   /v1/accounting_mappings
GET    /v1/accounting_mappings/{id}
POST   /v1/accounting_mappings/{id}
DELETE /v1/accounting_mappings/{id}
POST   /v1/accounting_exports
GET    /v1/accounting_exports
GET    /v1/accounting_exports/{id}
GET    /v1/accounting_exports/{id}/lines
POST   /v1/accounting_exports/{id}/confirm
GET    /v1/accounting_exports/{id}/download
POST   /v1/accounting_exports/{id}/void
POST   /v1/accounting/yayoi/validate
POST   /v1/accounting/yayoi/preview
```

## Idempotency
CSV生成は二重出力しやすいため、`Idempotency-Key` を必須扱いにする。

```http
Idempotency-Key: yayoi-export-2026-05-tenant-001
```
