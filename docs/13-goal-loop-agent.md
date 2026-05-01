# Goal Loop / Codex継続実行 定義

## 目的

Codex CLI が一回の実装で止まらず、要件定義を満たすまで以下を繰り返す。

1. 要件を読む
2. 未実装項目を抽出する
3. 実装する
4. テストを作る
5. テストを実行する
6. 失敗を修正する
7. 進捗ログを更新する
8. 完了条件を満たすまで繰り返す

## 基本思想

このプロジェクトでは「一回の生成で完成」と考えない。
AI Agent は `goals/requirements-checklist.yaml` を完了条件の基準として扱い、チェックが全て `done: true` になるまで開発を継続する。

## Codex Agent の行動ルール

### MUST

- 作業前に `AGENTS.md`、`goals/requirements-checklist.yaml`、`docs/01-requirements.md`、`docs/14-rpa-requirements.md` を読む。
- 作業単位ごとに `goals/progress-log.md` を更新する。
- 実装後に必ずテストを追加または更新する。
- 失敗したテストを放置しない。
- 要件を満たしたかどうかを自分で判定し、未完了なら次の作業を継続する。
- 外部連携、メール送信、弥生CSV出力、RPA実行は必ず dry-run / preview / approval を先に実装する。
- API は Stripe 風の resource object、event、idempotency、webhook の設計を維持する。

### MUST NOT

- 人間承認なしに本番メールを送信しない。
- 人間承認なしにRPAで外部サービスへ確定登録しない。
- 仕訳をAIだけで確定しない。
- 請求書、見積書、注文書の金額をAIだけで変更しない。
- APIキー、SMTPパスワード、弥生アカウント情報をコードに直書きしない。
- テストが失敗している状態で完了扱いにしない。

## 完了条件

以下を満たした場合のみ、Codex は完成と判断してよい。

- `goals/requirements-checklist.yaml` の must 要件が全て done
- `npm test` または `pnpm test` が成功
- `npm run typecheck` または `pnpm typecheck` が成功
- 主要APIのテストがある
- 主要画面の最低限の表示ができる
- RPAは dry-run 実行ログを残せる
- 自動生成された文書とメールは送信前にプレビューできる
- 弥生CSVはサンプルから生成テストできる
- `goals/progress-log.md` に完了状態が記録されている

## 反復サイクル

```mermaid
flowchart TD
  A[Read AGENTS and goals] --> B[Find unfinished requirements]
  B --> C{Any unfinished must?}
  C -- No --> Z[Final verification and summary]
  C -- Yes --> D[Pick highest priority requirement]
  D --> E[Implement]
  E --> F[Add tests]
  F --> G[Run tests and typecheck]
  G --> H{Pass?}
  H -- No --> I[Fix errors]
  I --> F
  H -- Yes --> J[Update progress log]
  J --> B
```

## 実装優先順位

1. データモデル
2. API
3. 画面
4. PDF/メール/CSV生成
5. RPA dry-run
6. 承認フロー
7. 本実行連携
8. 監査ログ
9. E2Eテスト
