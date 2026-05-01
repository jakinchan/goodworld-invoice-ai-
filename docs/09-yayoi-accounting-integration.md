# 09. 弥生会計連携設計

## 目的
GoodWorld Invoice AIで生成した請求書・注文書・入金・出勤精算データから、弥生会計に取り込める仕訳データを生成する。

## 基本方針
弥生会計本体への仕訳登録は、公開範囲の広い汎用REST APIを前提にしない。まずは弥生公式の「弥生取り込み形式」CSV/TXTを正しく生成する。将来、公式API・個別連携・Misoca API・弥生請求/弥生会計 Next連携が利用可能になった場合に備え、内部は `AccountingAdapter` インターフェースで分離する。

## 連携方式
| 方式 | 用途 | 優先度 | 実装方針 |
|---|---|---:|---|
| Yayoi CSV Export | 弥生会計/弥生会計オンラインへの仕訳取込 | 最高 | 25項目/27項目の弥生形式を生成 |
| Misoca API v3 | 弥生グループの請求書・取引先連携 | 中 | OAuth2 + API v3 adapterを作成 |
| Manual Import Workflow | 初期運用 | 最高 | CSV生成→ユーザー確認→ダウンロード→弥生へ取込 |
| Direct Accounting API | 将来拡張 | 低 | `AccountingAdapter.postJournalEntries()` を予約 |

## 仕訳生成対象
| GoodWorldデータ | 弥生側の仕訳例 | タイミング |
|---|---|---|
| 請求書を発行 | 借方: 売掛金 / 貸方: 売上高 | 請求書ステータス `finalized` |
| 入金登録 | 借方: 普通預金 / 貸方: 売掛金 | 支払ステータス `paid` |
| 発注書を承認 | 原則は仕訳未作成。検収/請求書受領時に買掛計上 | PO承認のみでは未計上 |
| 受取請求書を承認 | 借方: 外注費/仕入/消耗品費 / 貸方: 買掛金/未払金 | 受取請求書承認時 |
| 支払登録 | 借方: 買掛金/未払金 / 貸方: 普通預金 | 支払完了時 |
| 出勤情報から請求 | 借方: 売掛金 / 貸方: 売上高 | 勤怠締め→請求書作成時 |

## 追加画面
- 会計連携ダッシュボード
- 弥生会計設定
- 勘定科目マッピング
- 取引先補助科目マッピング
- 仕訳生成ウィザード
- 仕訳プレビュー
- エラー修正
- 弥生CSVダウンロード
- エクスポート履歴
- Misoca API連携設定

## API設計
```http
GET    /v1/accounting_mappings
POST   /v1/accounting_mappings
POST   /v1/accounting_exports
GET    /v1/accounting_exports/{id}
GET    /v1/accounting_exports/{id}/lines
GET    /v1/accounting_exports/{id}/download
POST   /v1/accounting/yayoi/preview
POST   /v1/accounting/yayoi/validate
```

## セキュリティ
- エクスポートCSVは監査ログ対象。
- ダウンロードURLは短時間署名付きURLにする。
- CSV再生成時は前回との差分を保存する。
- 弥生取込済みフラグは人間が手動確認して付ける。
- AIは仕訳案を作れるが、確定・出力は人間承認を必須にする。
