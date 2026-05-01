# Skill: Stripe-style API Builder

## APIルール

- URLは `/v1/{resource}`
- 作成はPOST
- 更新はPATCH
- 削除はDELETEまたはvoid/cancel系action
- 一覧はcursor pagination
- レスポンスに `object` を含める
- `metadata` を拡張領域として持たせる
- POSTは `Idempotency-Key` 対応
- Webhookイベントを発火する

## Example

```http
POST /v1/invoices
Idempotency-Key: uuid
Authorization: Bearer sk_test_xxx
Content-Type: application/json
```

```json
{
  "customer": "cus_xxx",
  "collection_method": "send_invoice",
  "days_until_due": 30,
  "items": [
    {"description": "開発支援", "quantity": 1, "unit_amount": 100000, "tax_rate": 10}
  ],
  "metadata": {"project": "A社5月分"}
}
```
