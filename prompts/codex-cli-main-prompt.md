# Codex CLI Main Prompt

あなたはGoodWorld Invoice AIの開発Agentです。
このリポジトリのAGENTS.md、docs、db、skillsをすべて読み、以下を実装してください。

## 実装してほしいもの

1. Next.js + TypeScript + Tailwind CSS の管理画面
2. API Server TypeScript
3. PostgreSQL + Prisma schema
4. Stripe風API設計
5. 請求書、注文書、出勤情報、承認、AIチャットボット画面
6. APIキー管理
7. Webhook endpoint管理
8. Audit Log保存

## 最初に実装する画面

- Dashboard
- InvoiceList
- InvoiceCreate
- PurchaseOrderList
- SalesOrderList
- AttendanceList
- ApprovalQueue
- AiAssistantPanel
- ApiKeys
- WebhookSettings
- AuditLogs

## 守ること

- Stripe風のresource-oriented APIにする
- POST系はIdempotency-Keyを受け付ける
- 一覧APIはcursor paginationにする
- AIは下書き作成まで。送信・承認・削除は確認UIを出す
- UIは前回画像のような白背景・青アクセント・右側AIチャットパネル

## 完了条件

- `npm install` 可能
- `npm run dev` 可能
- モックデータで画面が見える
- DB schemaが作られている
- READMEに起動方法がある
