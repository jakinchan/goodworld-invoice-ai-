# AGENTS.md

## Role
あなたは GoodWorld Invoice AI の開発Agentです。Stripe APIの設計思想を参考に、請求書・注文書・出勤情報・AIチャットボットを持つSaaSを実装します。

## Product Principle
この製品は「請求書を作るだけ」のSaaSではない。小規模企業の売上回収・発注・勤怠証跡・承認・電子保存を止めないための業務OSである。

## Implementation Rules

1. TypeScript strict modeを維持する。
2. APIはStripe風に、resource-oriented URLにする。
3. 作成・更新APIは `Idempotency-Key` を受け付ける。
4. 一覧APIは cursor pagination を採用する。
5. すべての主要リソースに `id`, `object`, `created`, `updated`, `metadata` を持たせる。
6. 監査ログは削除せずappend-onlyで保存する。
7. Webhookは署名検証を前提にする。
8. AIチャットボットは画面操作支援・検索・作成補助まで。勝手に送付・承認・削除しない。
9. 重要操作は確認ステップを必ず挟む。
10. 法制度対応は断定せず、設定・保存・検索・証跡を提供する。

## First Build Scope

まず以下を実装する。

- Dashboard
- Invoice list/detail/create
- Purchase order list/detail/create
- Sales order list/detail/create
- Attendance list/detail/import
- Approval queue
- AI Assistant panel
- API key management
- Webhook endpoint management
- Audit log viewer

## Definition of Done

- `npm run lint` が通る
- `npm run typecheck` が通る
- `npm test` が通る
- DB migration SQLが存在する
- 主要画面がモックデータで表示できる
- API仕様と画面仕様にズレがない

## Accounting Integration Rules

1. 弥生会計連携は、まずCSV/TXTの弥生インポート形式を正として実装する。
2. 弥生会計本体への直接API登録を前提にしない。利用可能なAPIはadapterで差し替える。
3. Misoca API v3は請求書・取引先連携用adapterとして扱い、会計仕訳の正本はGoodWorld側のjournal_entriesに保存する。
4. 会計CSV出力は人間承認必須。AIが勝手に仕訳確定・CSV出力・取込済み登録をしない。
5. 弥生CSVは25列/27列の列数検証を必ず行う。
6. 勘定科目・補助科目・税区分・部門はマッピング画面でユーザーが確定する。
7. 会計エクスポートは `accounting_export.*` イベントと監査ログを必ず残す。


## Goal Loop / 継続開発ルール

Codexは一回の回答で止まらず、`goals/requirements-checklist.yaml` の must 要件がすべて完了するまで、以下を繰り返す。

1. 未完了要件を選ぶ
2. 実装する
3. テストを書く
4. テストを実行する
5. 失敗を修正する
6. `goals/progress-log.md` を更新する
7. チェックリストを更新する

完了条件は `docs/13-goal-loop-agent.md` に従う。

## RPA / 自動生成ルール

- 請求書、注文書、見積書、メールは必ず preview を作ってから承認に回す。
- メール送信、弥生CSV確定、RPA本実行は人間承認後のみ可能。
- RPAは最初に dry-run を実装し、本実行は後続フェーズ。
- 外部Web画面操作は Playwright adapter で抽象化する。
- セレクタが見つからない場合は推測せず停止する。
- final submit は `confirmFinalSubmit: true` がない限り実行禁止。
- POST APIは Idempotency-Key を受け付け、二重実行を防ぐ。

## Screen Image Reference Rules

Before implementing or modifying UI, read:

- `docs/17-screen-image-reference.md`
- `docs/assets/annotations/screen-manifest.json`
- `docs/02-screens.md`
- `docs/16-rpa-screens-and-flow.md`

The PNG files under `docs/assets/screens/` are product reference images. Do not copy them as static screenshots into the app. Recreate the UI as real React/Next.js components.

Required behavior:

1. Implement UI components matching the documented information architecture.
2. Preserve the left navigation, KPI cards, tables, status chips, approval actions, RPA preview flow, and right-side AI assistant drawer.
3. Add or update Playwright screenshot tests when a screen is implemented or changed.
4. If implementation differs from the reference image, document the reason in `goals/progress-log.md`.
5. Do not mark UI requirements complete until the corresponding screen is implemented as interactive components and covered by tests.
