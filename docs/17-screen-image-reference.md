# 17. 画面画像リファレンス / Screen Image Reference

この文書は、Codex / AI Agent が画面の完成イメージを理解するための参照資料です。実装時は、画像をそのままコピーするのではなく、ここに記載した構造・UI部品・業務意味を読み取り、Next.js画面として再構成してください。

## 参照画像一覧

| ID | 画像 | 用途 |
|---|---|---|
| `screen_invoice_dashboard_collage` | `docs/assets/screens/01-invoice-dashboard-collage.png` | 請求書SaaSの基本画面セット |
| `screen_order_attendance_dashboard` | `docs/assets/screens/02-order-attendance-dashboard.png` | 注文書・出勤情報を追加した統合画面 |
| `screen_ai_assistant_dashboard` | `docs/assets/screens/03-ai-assistant-dashboard.png` | Wix風AIチャットボット付き完成画面 |

詳細な機能解釈は `docs/assets/annotations/screen-manifest.json` を参照してください。

---

## 1. 共通UI原則

- 画面全体は白背景・淡いグレー背景・白カードを基調にする。
- 主要色は青。成功は緑、警告はオレンジ、危険は赤を使う。
- 左サイドバーは濃紺系で固定し、現在画面は青いアクティブ状態にする。
- カードは角丸、薄い影、十分な余白を持たせる。
- テーブルは業務画面として読みやすく、ステータスはチップ表示にする。
- AIチャットボットは右側ドロワーとして表示し、業務画面を邪魔しない。

---

## 2. 実装対象画面

### 2.1 ダッシュボード

参照画像:

![請求書ダッシュボード](assets/screens/01-invoice-dashboard-collage.png)

必須要素:

- KPIカード
  - 今月の請求額
  - 未入金額
  - 入金予定額
  - 承認待ち
  - 期限超過
- 請求額推移チャート
- 期限超過請求書カード
- 最近の活動
- お知らせ
- モバイルプレビュー

### 2.2 請求書一覧・請求書作成

必須要素:

- 請求書一覧テーブル
- 検索欄
- ステータス絞り込み
- 期間絞り込み
- 詳細検索
- 請求書作成ボタン
- 請求書作成フォーム
- 明細入力
- 税率・消費税・合計計算
- AIチェック結果
- プレビュー
- 保存して承認へ

### 2.3 注文書・出勤情報統合画面

参照画像:

![注文書・出勤情報ダッシュボード](assets/screens/02-order-attendance-dashboard.png)

必須要素:

- クイックアクション
  - 請求書作成
  - 見積書作成
  - 注文書作成
  - 取引先登録
  - 出勤打刻
  - ファイル読込
- 注文書一覧
- 受注注文書一覧
- 出勤状況一覧
- 出勤カレンダー
- 承認フロー待ち一覧
- 出勤情報から請求書作成への導線

### 2.4 AIアシスタント付き画面

参照画像:

![AIアシスタント付きダッシュボード](assets/screens/03-ai-assistant-dashboard.png)

必須要素:

- 右側固定AIアシスタントパネル
- 会話履歴
- おすすめ質問チップ
- 入力欄
- 送信ボタン
- AIからの業務提案カード
- AI生成結果のプレビュー
- 承認ボタン
- RPA dry-runボタン

AIができること:

- 未入金請求書を教える
- 請求書を作成する
- 注文書を作成する
- 見積書を作成する
- 出勤情報から請求明細を作成する
- メール文面を作成する
- 弥生会計CSVを生成する前の仕訳候補を作る

AIが勝手にやってはいけないこと:

- メールの外部送信
- RPA本番実行
- 請求書の確定送付
- 弥生会計取込済みステータスへの変更
- 承認の代行

---

## 3. Codex実装時の読み取りルール

Codexは画面実装前に、必ず以下を読むこと。

1. `docs/02-screens.md`
2. `docs/16-rpa-screens-and-flow.md`
3. `docs/17-screen-image-reference.md`
4. `docs/assets/annotations/screen-manifest.json`
5. `goals/requirements-checklist.yaml`

画像はデザイン方向と情報構造の参照であり、ピクセル完全一致を要求しない。ただし、以下は必須とする。

- 左サイドバーの情報設計を維持する。
- KPIカード、テーブル、ステータスチップ、承認ボタンを実装する。
- AIチャットパネルは右側に常駐可能な構造にする。
- 注文書・出勤情報は請求書生成と接続する。
- RPAと外部送信は preview / approval / dry-run を通す。

---

## 4. 画面実装チェックリスト

| チェック | 内容 |
|---|---|
| `UI-001` | 左サイドバーに請求書、見積書、注文書、出勤情報、承認フロー、AIアシスタントがある |
| `UI-002` | ダッシュボードにKPIカードがある |
| `UI-003` | 請求書一覧テーブルがある |
| `UI-004` | 注文書一覧テーブルがある |
| `UI-005` | 出勤状況一覧と出勤カレンダーがある |
| `UI-006` | AIアシスタント右パネルがある |
| `UI-007` | AIから請求書・注文書・見積書・メール生成を起動できる |
| `UI-008` | 外部送信・RPA本番実行は承認必須 |
| `UI-009` | モバイル表示でKPIと主要メニューが読める |
| `UI-010` | Playwrightで主要画面のスクリーンショットテストを作成する |

---

## 5. Visual Regression 方針

実装後、Playwrightで以下のスクリーンショットを保存する。

- `dashboard.png`
- `invoices.png`
- `orders.png`
- `attendance.png`
- `ai-assistant-open.png`

初回は基準画像として保存し、以降はUI崩れを検出する。
