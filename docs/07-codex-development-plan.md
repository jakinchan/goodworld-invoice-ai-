# Codex CLI 開発計画

## Step 1: プロジェクト初期化

Codexへ指示:

```text
AGENTS.md、docs、db/schema.sqlを読み、Next.js + TypeScript + Tailwind + API Server + Prisma構成のモノレポを初期化してください。画面はまずモックデータでよいです。
```

## Step 2: DBとAPI

```text
Stripe風API設計に従って、customers、invoices、purchase_orders、sales_orders、attendance_records、approvals、audit_logsのCRUD APIを実装してください。POST系はIdempotency-Keyを保存してください。一覧はcursor paginationにしてください。
```

## Step 3: 画面

```text
docs/02-screens.mdに従って、ダッシュボード、請求書一覧、注文書一覧、出勤情報一覧、承認待ち、AIアシスタントを実装してください。右側にWix風AIチャットパネルを固定表示してください。
```

## Step 4: AI Assistant

```text
AI Assistantは、自然言語から検索・下書き作成・画面遷移を支援する設計にしてください。送付、承認、削除は必ず確認カードを表示し、直接実行しないでください。
```

## Step 5: Webhook

```text
Webhook endpoint管理画面とイベント送信処理を実装してください。GoodWorld-SignatureヘッダーでHMAC SHA256署名を付けてください。
```
