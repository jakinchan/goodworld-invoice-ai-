import { AppShell, EmptyPreview, PageHeader, PrimaryButton, SecondaryButton, StatusChip } from '../../components';

export default function AttendanceImportPage() {
  return (
    <AppShell active="attendance">
      <PageHeader
        title="出勤CSVインポート"
        description="取込前に列、日付、作業時間を検証し、承認待ちのプレビューを作成します。"
        action={<SecondaryButton href="/attendance">一覧へ戻る</SecondaryButton>}
      />
      <div className="detail-grid">
        <section className="table-panel">
          <div className="form-grid">
            <label className="form-field">
              CSVファイル
              <input type="file" />
            </label>
            <label className="form-field">
              対象月
              <input type="month" defaultValue="2026-05" />
            </label>
            <label className="form-field">
              取込モード
              <select defaultValue="preview">
                <option value="preview">プレビューのみ</option>
                <option value="approval">承認申請まで</option>
              </select>
            </label>
          </div>
          <table className="data-table" style={{ marginTop: 16 }}>
            <thead>
              <tr>
                <th>検証項目</th>
                <th>結果</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>列数</td>
                <td>
                  <StatusChip status="approved" />
                </td>
              </tr>
              <tr>
                <td>日付形式</td>
                <td>
                  <StatusChip status="approved" />
                </td>
              </tr>
              <tr>
                <td>重複打刻</td>
                <td>
                  <StatusChip status="pending_approval" />
                </td>
              </tr>
            </tbody>
          </table>
          <div className="inline-actions" style={{ marginTop: 16 }}>
            <PrimaryButton href="/attendance">プレビューを保存</PrimaryButton>
          </div>
        </section>
        <EmptyPreview title="インポートプレビュー">確定登録は行わず、差分と警告を確認してから承認へ回します。</EmptyPreview>
      </div>
    </AppShell>
  );
}
