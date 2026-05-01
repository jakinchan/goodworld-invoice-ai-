# 10. 弥生会計 項目マッピング仕様

## YayoiJournalRow 25/27項目
| No | CSV列 | 項目 | 内部フィールド | 例 |
|---:|---|---|---|---|
| 1 | A | 識別フラグ | identifier_flag | 2000 |
| 2 | B | 伝票No. | voucher_no | 000001 |
| 3 | C | 決算 | closing_type | 空欄 |
| 4 | D | 取引日付 | transaction_date | 2026/05/31 |
| 5 | E | 借方勘定科目 | debit_account | 売掛金 |
| 6 | F | 借方補助科目 | debit_sub_account | 株式会社サンプル |
| 7 | G | 借方部門 | debit_department | 営業部 |
| 8 | H | 借方税区分 | debit_tax_category | 対象外 |
| 9 | I | 借方金額 | debit_amount | 110000 |
| 10 | J | 借方税金額 | debit_tax_amount | 0 |
| 11 | K | 貸方勘定科目 | credit_account | 売上高 |
| 12 | L | 貸方補助科目 | credit_sub_account | システム開発 |
| 13 | M | 貸方部門 | credit_department | 営業部 |
| 14 | N | 貸方税区分 | credit_tax_category | 課税売上10% |
| 15 | O | 貸方金額 | credit_amount | 110000 |
| 16 | P | 貸方税金額 | credit_tax_amount | 10000 |
| 17 | Q | 摘要 | description | INV-2026-0001 システム開発費 |
| 18 | R | 番号 | document_number | INV-2026-0001 |
| 19 | S | 期日 | due_date | 2026/06/30 |
| 20 | T | タイプ | journal_type | 0 |
| 21 | U | 生成元 | source | GW請 |
| 22 | V | 仕訳メモ | journal_memo | GoodWorld Invoice AI |
| 23 | W | 付箋1 | sticky_1 | 0 |
| 24 | X | 付箋2 | sticky_2 | 0 |
| 25 | Y | 調整 | adjustment | no |
| 26 | Z | 借方取引先名 | debit_partner_name | 株式会社サンプル |
| 27 | AA | 貸方取引先名 | credit_partner_name | 株式会社サンプル |

## デフォルト仕訳ルール
### 請求書発行時
借方: 売掛金 / 対象外 / 税込合計  
貸方: 売上高 / 課税売上10% / 税込合計

### 入金時
借方: 普通預金 / 対象外 / 入金額  
貸方: 売掛金 / 対象外 / 入金額

### 受取請求書承認時
借方: 外注費 または 仕入高 または 消耗品費 / 課税仕入10% / 税込合計  
貸方: 買掛金 または 未払金 / 対象外 / 税込合計

### 支払時
借方: 買掛金 または 未払金 / 対象外 / 支払額  
貸方: 普通預金 / 対象外 / 支払額

## バリデーション
- 借方金額と貸方金額は一致すること。
- 取引日付は会計期間内であること。
- 金額・日付・数字は半角形式で出力すること。
- 摘要は弥生仕様に合わせて切り詰めること。
- 勘定科目名は弥生側の登録名と一致させること。
- 税区分はユーザーが設定画面で明示的にマッピングすること。
