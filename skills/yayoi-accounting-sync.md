# Skill: Yayoi Accounting Sync

## Goal
GoodWorld Invoice AIの業務データから、弥生会計に取り込める仕訳CSV/TXTを生成する。

## Rules
1. 直接API登録を前提にしない。まず弥生インポート形式CSVを生成する。
2. AIが勘定科目を推定する場合は `suggested` として保存し、人間承認前に確定しない。
3. 借方金額と貸方金額が一致しない仕訳は出力禁止。
4. 税区分未設定の仕訳は `requires_mapping` にする。
5. エクスポート済みデータの再出力は差分表示を行う。
6. CSVはShift_JISとUTF-8 BOMの両方を選択可能にする。
7. 弥生取り込み後の最終確認は人間が行い、`imported_manually_at` を保存する。
