# 11. 会計連携 画面・画面遷移

## 画面遷移
```mermaid
flowchart TD
  Dashboard[ダッシュボード] --> AccDashboard[会計連携ダッシュボード]
  AccDashboard --> YayoiSettings[弥生会計設定]
  YayoiSettings --> AccountMapping[勘定科目マッピング]
  YayoiSettings --> PartnerMapping[取引先補助科目マッピング]
  AccDashboard --> ExportWizard[仕訳生成ウィザード]
  ExportWizard --> Preview[仕訳プレビュー]
  Preview --> ErrorFix[エラー修正]
  ErrorFix --> Preview
  Preview --> Download[弥生CSVダウンロード]
  Download --> History[エクスポート履歴]
  AccDashboard --> MisocaSettings[Misoca API連携設定]
```

## 仕訳生成業務フロー
```mermaid
sequenceDiagram
  participant U as User
  participant GW as GoodWorld Invoice AI
  participant AI as AI Assistant
  participant DB as DB
  participant CSV as Yayoi CSV Export

  U->>GW: 対象期間とデータ種別を選択
  GW->>DB: 請求書・入金・受取請求書・支払を取得
  GW->>AI: 仕訳候補の検査を依頼
  AI-->>GW: 科目候補・警告・不足項目を返す
  GW-->>U: 仕訳プレビュー表示
  U->>GW: 修正・承認
  GW->>CSV: 弥生形式CSV生成
  CSV-->>U: ダウンロード
  GW->>DB: accounting_export + audit_log保存
```
