# RPA / 自動生成 API設計 Stripe風

## 設計方針

Stripe風に以下の原則を採用する。

- APIバージョンは `/v1`
- リソースは名詞の複数形
- IDは接頭辞付き
- `metadata` を全リソースに持たせる
- POSTは `Idempotency-Key` を必須推奨
- 処理結果は `event` として保存
- 外部通知は webhook 形式
- 破壊的処理は cancel / void / archive のように状態遷移で表現する

## Resource ID Prefix

| Resource | Prefix |
|---|---|
| automation_job | `auto_` |
| document_generation | `dgen_` |
| email_generation | `egen_` |
| rpa_run | `rparun_` |
| recurring_rule | `rrule_` |
| goal_run | `goalrun_` |
| generated_document | `gdoc_` |
| template | `tmpl_` |
| event | `evt_` |

## Automation Job Object

```json
{
  "id": "auto_20260501_000001",
  "object": "automation_job",
  "tenant_id": "ten_001",
  "type": "invoice_generation",
  "status": "requires_preview",
  "source_type": "attendance",
  "source_id": "att_001",
  "target_type": "invoice",
  "target_id": null,
  "dry_run": true,
  "requires_approval": true,
  "approved_by": null,
  "approved_at": null,
  "created": 1777603200,
  "metadata": {
    "project": "SES monthly billing"
  }
}
```

## Status

```text
draft
requires_preview
previewed
requires_approval
approved
running
succeeded
failed
cancelled
```

## API一覧

### Create automation job

```http
POST /v1/automation_jobs
Idempotency-Key: uuid
```

Request:

```json
{
  "type": "invoice_generation",
  "source_type": "attendance",
  "source_id": "att_001",
  "dry_run": true,
  "requires_approval": true,
  "metadata": {
    "period": "2026-04"
  }
}
```

Response:

```json
{
  "id": "auto_001",
  "object": "automation_job",
  "status": "requires_preview"
}
```

### Preview automation job

```http
POST /v1/automation_jobs/{id}/preview
```

Creates draft documents and draft email bodies. Does not send emails.

### Approve automation job

```http
POST /v1/automation_jobs/{id}/approve
```

Only users with approval permission can approve.

### Run automation job

```http
POST /v1/automation_jobs/{id}/run
```

If `dry_run=true`, creates operation logs only.
If `dry_run=false`, executes actual approved operation.

### Cancel automation job

```http
POST /v1/automation_jobs/{id}/cancel
```

State transition only. No hard delete.

## Document Generation

```http
POST /v1/document_generations
```

Request:

```json
{
  "document_type": "invoice",
  "source_type": "order",
  "source_id": "ord_001",
  "template_id": "tmpl_invoice_standard_ja",
  "language": "ja",
  "dry_run": true
}
```

## Email Generation

```http
POST /v1/email_generations
```

Request:

```json
{
  "email_type": "invoice_delivery",
  "source_type": "invoice",
  "source_id": "inv_001",
  "language": "ja",
  "tone": "polite_business",
  "dry_run": true
}
```

## Recurring Rules

```http
POST /v1/recurring_rules
```

Request:

```json
{
  "name": "月次保守費請求",
  "resource_type": "invoice",
  "source_template_id": "tmpl_invoice_maintenance",
  "frequency": "monthly",
  "day_of_month": 25,
  "timezone": "Asia/Tokyo",
  "next_run_at": "2026-05-25T09:00:00+09:00"
}
```

## Events

イベントは内部監査と外部Webhook通知の両方に使用する。

```json
{
  "id": "evt_001",
  "object": "event",
  "type": "automation_job.succeeded",
  "data": {
    "object": {
      "id": "auto_001",
      "object": "automation_job"
    }
  },
  "created": 1777603200
}
```

## Webhook Events

- `automation_job.created`
- `automation_job.previewed`
- `automation_job.approved`
- `automation_job.running`
- `automation_job.succeeded`
- `automation_job.failed`
- `document_generation.created`
- `email_generation.created`
- `recurring_rule.executed`
- `rpa_run.succeeded`
- `rpa_run.failed`

## Idempotency

POST系APIでは `Idempotency-Key` を受け付ける。
同一キー・同一tenant・同一endpointの場合、最初のレスポンスを返す。
ジョブの二重作成、二重送信、二重請求を防止する。

## Error Object

```json
{
  "error": {
    "type": "invalid_request_error",
    "code": "approval_required",
    "message": "This automation job requires approval before run.",
    "param": "status"
  }
}
```
