# 画面遷移設計

```mermaid
flowchart TD
  Login[ログイン] --> Dashboard[ダッシュボード]

  Dashboard --> InvoiceList[請求書一覧]
  InvoiceList --> InvoiceCreate[請求書作成]
  InvoiceList --> InvoiceDetail[請求書詳細]
  InvoiceCreate --> ApprovalQueue[承認待ち]
  InvoiceDetail --> PaymentList[入金管理]

  Dashboard --> PurchaseOrderList[注文書 発注 一覧]
  Dashboard --> SalesOrderList[注文書 受注 一覧]
  PurchaseOrderList --> OrderDetail[注文書詳細]
  SalesOrderList --> OrderDetail
  OrderDetail --> InvoiceCreate

  Dashboard --> AttendanceList[出勤情報一覧]
  AttendanceList --> AttendanceMonthly[月次出勤集計]
  AttendanceMonthly --> InvoiceCreate
  AttendanceList --> ApprovalQueue

  Dashboard --> ApprovalQueue
  ApprovalQueue --> InvoiceDetail
  ApprovalQueue --> OrderDetail
  ApprovalQueue --> AttendanceMonthly

  Dashboard --> CustomerList[取引先一覧]
  Dashboard --> DocumentArchive[電子保存]
  Dashboard --> AuditLogs[監査ログ]
  Dashboard --> Settings[設定]
  Settings --> ApiKeys[APIキー管理]
  Settings --> WebhookSettings[Webhook設定]

  Dashboard --> AiAssistant[AIアシスタント]
  AiAssistant --> InvoiceCreate
  AiAssistant --> PurchaseOrderList
  AiAssistant --> AttendanceMonthly
```

## 代表フロー：出勤情報から請求書作成

```mermaid
sequenceDiagram
  actor User
  participant UI as Web UI
  participant AI as AI Assistant
  participant API as API Server
  participant DB as PostgreSQL

  User->>UI: 出勤情報一覧を開く
  UI->>API: GET /v1/attendance_records
  API->>DB: search attendance
  DB-->>API: records
  API-->>UI: list
  User->>AI: 5月のA社分で請求書を作って
  AI->>API: GET /v1/attendance_summaries?customer=A社&period=2024-05
  API-->>AI: summary
  AI-->>User: 下書き作成候補を提示
  User->>AI: 作成して
  AI->>API: POST /v1/invoices with Idempotency-Key
  API->>DB: create draft invoice
  API-->>AI: invoice draft
  AI-->>UI: 請求書作成画面へ遷移
```
