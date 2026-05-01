# Codex CLI Prompt: RPA画面実装

以下の画面を Next.js App Router で実装してください。

- `/automation`
- `/automation/jobs`
- `/automation/jobs/[id]`
- `/automation/generate`
- `/automation/preview/[id]`
- `/automation/approvals`
- `/automation/recurring`
- `/automation/recurring/new`
- `/automation/logs`
- `/goals`

## UI方針

- GoodWorld Invoice AI の既存UIに合わせる
- 左サイドバーに「自動生成」「定期作成」「RPAジョブ」「Goal進捗」を追加
- ダッシュボードカードを使う
- ステータスバッジを使う
- 承認前の送信ボタンは disabled
- dry-run と本実行を明確に区別する

## 必須コンポーネント

- AutomationStatusBadge
- GeneratedDocumentPreview
- GeneratedEmailPreview
- RpaRunTimeline
- RecurringRuleForm
- GoalChecklistTable
- ApprovalActionPanel

## Additional required UI reference step

Before coding screens, read `docs/17-screen-image-reference.md` and `docs/assets/annotations/screen-manifest.json`.
Use the PNG files in `docs/assets/screens/` as visual references and implement them as real Next.js components.
After implementation, add Playwright visual tests based on `tests/visual/screen-reference.spec.ts`.
