# Codex CLI Prompt: 弥生会計連携を実装する

AGENTS.md、docs/09-yayoi-accounting-integration.md、docs/10-yayoi-mapping.md、docs/11-accounting-screens-and-flow.md、docs/12-accounting-api-stripe-style.md を読んで、弥生会計連携機能を実装してください。

## 実装範囲
1. DB: accounting_providers / accounting_mappings / accounting_exports / accounting_export_lines / journal_entries / journal_entry_lines
2. API: accounting_mappings, accounting_exports, yayoi preview/validate/download
3. Exporter: Yayoi 25項目/27項目CSV生成、Shift_JIS / UTF-8 BOM対応、金額・日付・摘要・税区分のバリデーション
4. UI: 会計連携ダッシュボード、弥生会計設定、勘定科目マッピング、仕訳プレビュー、CSVダウンロード、エクスポート履歴
5. AI Assistant: 「5月分の弥生取込CSVを作って」への対応。ただし最終出力前に人間確認を必須にする。

## Acceptance Criteria
- サンプル請求書から `売掛金 / 売上高` の仕訳CSVが生成できる。
- サンプル入金から `普通預金 / 売掛金` の仕訳CSVが生成できる。
- マッピング不足時はCSV出力せず、エラー一覧に表示される。
- ダウンロードしたCSVが25列または27列になる。
- `npm run typecheck` と `npm test` が通る。
