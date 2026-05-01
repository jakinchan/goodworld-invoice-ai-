# GoodWorld Invoice AI

Stripe API design styleを参考にした、請求書・注文書・出勤情報・AIチャットボット統合SaaSのCodex CLI開発テンプレートです。

## 目的
中小企業・IT受託会社・日中取引企業向けに、以下を一体化します。

- 請求書管理
- 見積書管理
- 注文書（発注・受注）管理
- 出勤情報管理
- 承認フロー
- 入金管理
- 電子保存・監査ログ
- Wix風AIチャットボット
- Stripe風API / Webhook / Idempotency / API Keys

## 推奨スタック

- Frontend: Next.js + TypeScript + Tailwind CSS
- Backend: NestJS または Hono/Fastify + TypeScript
- DB: PostgreSQL
- ORM: Prisma
- Queue: Redis + BullMQ
- Storage: S3互換 / MinIO
- Auth: Auth.js / 独自JWT / API Key
- AI: OpenAI互換API / DeepSeek / ローカルLLM切替

## Codex CLIでの開始例

```bash
cd goodworld-invoice-ai-template
codex "AGENTS.md と docs を読んで、Next.js + API + Prisma の最小実装を作成してください。まず請求書一覧、注文書一覧、出勤情報一覧、AIチャットボットの画面を実装してください。"
```

## ディレクトリ

```text
.
├── AGENTS.md
├── README.md
├── docs/
├── db/
├── skills/
├── prompts/
├── apps/
├── packages/
├── infra/
└── tests/
```

## Yayoi Accounting Integration

弥生会計連携は `docs/09-yayoi-accounting-integration.md` 以降を参照してください。
最初の実装は「弥生取込CSV生成」です。

```bash
codex "prompts/codex-cli-yayoi-accounting-prompt.md を読んで、弥生会計連携のDB・API・画面・CSV exporterを実装してください。"
```

サンプルCSVは `samples/yayoi/yayoi_journal_27_sample.csv` にあります。


## RPA + Goal Loop 版のCodex実行

```bash
cd goodworld-invoice-ai-template
codex "prompts/codex-cli-rpa-goal-loop-prompt.md を読んで、要件チェックリストを満たすまで、RPA・自動生成・定期作成・Goal進捗機能を実装してください。外部送信はdry-runとpreviewまでにしてください。"
```

## 追加された主要機能

- Goalを定義し、要件を満たすまでCodexが継続実装するためのチェックリスト
- 請求書、見積書、注文書、メールの自動生成
- 出勤情報から請求書を作成する機能
- 注文書から請求書を作成する機能
- 定期・繰り返し作成
- RPAジョブ管理
- PlaywrightベースのRPA adapter雛形
- RPA dry-run と実行ログ
- 承認後のみメール送信・外部連携する安全設計

## Screen reference assets

The repository includes UI reference screenshots under:

- `docs/assets/screens/01-invoice-dashboard-collage.png`
- `docs/assets/screens/02-order-attendance-dashboard.png`
- `docs/assets/screens/03-ai-assistant-dashboard.png`

Codex should read `docs/17-screen-image-reference.md` and `docs/assets/annotations/screen-manifest.json` before implementing screens. These images define the intended dashboard, invoice/order/attendance layout, and right-side AI assistant drawer.
