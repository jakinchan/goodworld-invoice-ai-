# API設計：Stripe風ガイドライン

## 設計方針

Stripe APIのように、予測可能なresource-oriented URL、HTTP verbs、JSONレスポンス、標準HTTPステータスコードを使う。

## 共通オブジェクト形式

```json
{
  "id": "inv_01H...",
  "object": "invoice",
  "created": 1717200000,
  "updated": 1717201000,
  "livemode": false,
  "metadata": {},
  "status": "draft"
}
```

## ID Prefix

| Resource | Prefix |
|---|---|
| tenant | ten_ |
| user | usr_ |
| customer | cus_ |
| invoice | inv_ |
| invoice_item | ii_ |
| purchase_order | po_ |
| sales_order | so_ |
| attendance_record | att_ |
| payment | pay_ |
| approval | appr_ |
| document | doc_ |
| event | evt_ |
| webhook_endpoint | we_ |
| api_key | key_ |
| audit_log | log_ |
| ai_thread | ait_ |
| ai_message | aim_ |

## 認証

```http
Authorization: Bearer sk_test_xxx
```

管理画面はJWT、外部連携はAPI Keyを使用する。

## Idempotency

作成・更新・送付など副作用を持つPOST/PUT/PATCHでは、`Idempotency-Key` を受け取る。

```http
Idempotency-Key: 2f6b62d8-7d1b-4ff2-9a9a-9b0e0f0e3a11
```

同じテナント・同じAPIキー・同じIdempotency-Keyの場合、同じ結果を返す。

## Pagination

```http
GET /v1/invoices?limit=20&starting_after=inv_xxx
```

Response:

```json
{
  "object": "list",
  "url": "/v1/invoices",
  "has_more": true,
  "data": []
}
```

## Error形式

```json
{
  "error": {
    "type": "invalid_request_error",
    "code": "missing_required_param",
    "message": "customer is required",
    "param": "customer",
    "request_id": "req_..."
  }
}
```

## API一覧

### Customers

```http
GET    /v1/customers
POST   /v1/customers
GET    /v1/customers/:id
PATCH  /v1/customers/:id
DELETE /v1/customers/:id
```

### Invoices

```http
GET   /v1/invoices
POST  /v1/invoices
GET   /v1/invoices/:id
PATCH /v1/invoices/:id
POST  /v1/invoices/:id/finalize
POST  /v1/invoices/:id/send
POST  /v1/invoices/:id/void
POST  /v1/invoices/:id/mark_paid
```

### Invoice Items

```http
GET    /v1/invoice_items?invoice=inv_xxx
POST   /v1/invoice_items
PATCH  /v1/invoice_items/:id
DELETE /v1/invoice_items/:id
```

### Purchase Orders

```http
GET   /v1/purchase_orders
POST  /v1/purchase_orders
GET   /v1/purchase_orders/:id
PATCH /v1/purchase_orders/:id
POST  /v1/purchase_orders/:id/approve
POST  /v1/purchase_orders/:id/convert_to_invoice
```

### Sales Orders

```http
GET   /v1/sales_orders
POST  /v1/sales_orders
GET   /v1/sales_orders/:id
PATCH /v1/sales_orders/:id
POST  /v1/sales_orders/:id/approve
POST  /v1/sales_orders/:id/convert_to_invoice
```

### Attendance

```http
GET   /v1/attendance_records
POST  /v1/attendance_records
GET   /v1/attendance_records/:id
PATCH /v1/attendance_records/:id
POST  /v1/attendance_records/import
GET   /v1/attendance_summaries
POST  /v1/attendance_summaries/:id/convert_to_invoice
```

### Approvals

```http
GET  /v1/approvals
POST /v1/approvals/:id/approve
POST /v1/approvals/:id/reject
POST /v1/approvals/:id/comment
```

### AI Assistant

```http
POST /v1/ai/threads
GET  /v1/ai/threads/:id
POST /v1/ai/threads/:id/messages
POST /v1/ai/actions/preview
POST /v1/ai/actions/confirm
```

### API Keys

```http
GET    /v1/api_keys
POST   /v1/api_keys
POST   /v1/api_keys/:id/revoke
```

### Webhooks

```http
GET    /v1/webhook_endpoints
POST   /v1/webhook_endpoints
PATCH  /v1/webhook_endpoints/:id
DELETE /v1/webhook_endpoints/:id
```

## Event Types

- invoice.created
- invoice.updated
- invoice.finalized
- invoice.sent
- invoice.paid
- invoice.overdue
- purchase_order.created
- purchase_order.approved
- sales_order.created
- sales_order.approved
- attendance_record.created
- attendance_summary.approved
- approval.created
- approval.approved
- approval.rejected
- ai.action.previewed
- ai.action.confirmed

## Webhook署名

送信時に以下を付与する。

```http
GoodWorld-Signature: t=timestamp,v1=hmac_sha256
```

署名対象:

```text
timestamp + "." + raw_body
```
