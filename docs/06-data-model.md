# データモデル概要

## 主要エンティティ

- Tenant
- User
- Role
- Customer
- Invoice
- InvoiceItem
- PurchaseOrder
- SalesOrder
- OrderItem
- AttendanceRecord
- AttendanceSummary
- Approval
- Payment
- Document
- AuditLog
- ApiKey
- WebhookEndpoint
- Event
- AiThread
- AiMessage
- IdempotencyKey

## Stripe風共通カラム

全主要テーブルに以下を持たせる。

- id
- object
- tenant_id
- created_at
- updated_at
- deleted_at nullable
- livemode boolean
- metadata jsonb

## 状態設計

### invoice.status

- draft
- pending_approval
- approved
- open
- sent
- partially_paid
- paid
- overdue
- void

### order.status

- draft
- pending_approval
- approved
- sent
- received
- inspected
- invoiced
- canceled

### attendance.status

- draft
- submitted
- approved
- rejected
- invoiced

### approval.status

- pending
- approved
- rejected
- canceled
