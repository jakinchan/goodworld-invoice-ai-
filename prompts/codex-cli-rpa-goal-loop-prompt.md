# Codex CLI Prompt: RPA + Goal Loop 実装

あなたは GoodWorld Invoice AI の開発Agentです。
このリポジトリを読み、要件を満たすまで実装を継続してください。

## 最初に読むファイル

1. AGENTS.md
2. goals/requirements-checklist.yaml
3. docs/13-goal-loop-agent.md
4. docs/14-rpa-requirements.md
5. docs/15-rpa-api-design-stripe-style.md
6. docs/16-rpa-screens-and-flow.md
7. skills/goal-loop-agent.md
8. skills/rpa-document-generation.md
9. skills/rpa-browser-automation.md

## 実装対象

以下を実装してください。

### Goal Loop

- requirements-checklist.yaml を読んで未完了要件を抽出
- 完了した要件を更新する仕組み
- progress-log.md を更新する運用
- `npm run goal:status` のような確認コマンド

### RPA

- automation_jobs
- document_generations
- email_generations
- recurring_rules
- rpa_runs
- generated_documents
- generated_emails
- templates

### 自動生成

- 見積書生成
- 注文書生成
- 請求書生成
- メール本文生成
- 出勤情報から請求書生成
- 注文書から請求書生成
- 定期請求書生成

### 画面

- 自動生成ダッシュボード
- RPAジョブ一覧
- RPAジョブ詳細
- 生成プレビュー
- 承認画面
- 定期作成ルール一覧
- 定期作成ルール作成
- Goal進捗画面

### API

Stripe風APIとして実装する。

- `POST /v1/automation_jobs`
- `GET /v1/automation_jobs`
- `GET /v1/automation_jobs/:id`
- `POST /v1/automation_jobs/:id/preview`
- `POST /v1/automation_jobs/:id/approve`
- `POST /v1/automation_jobs/:id/run`
- `POST /v1/document_generations`
- `POST /v1/email_generations`
- `POST /v1/recurring_rules`
- `GET /v1/rpa_runs`
- `GET /v1/events`

## 絶対条件

- POST API は Idempotency-Key 対応
- メールは承認前に送信しない
- RPA本実行は dry-run 実装後
- AI生成結果はプレビュー必須
- 弥生CSVは25/27項目形式の検証を入れる
- テストを追加する
- typecheckを通す
- progress-log.md を更新する

## 実行方針

一回で全てできない場合でも止まらず、未完了要件を順番に実装してください。
ただし、外部サービスの本番送信や本番登録はモックまたはdry-runにしてください。
