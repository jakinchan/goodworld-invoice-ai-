import { AppShell, ApprovalActions, EmptyPreview, PageHeader, PrimaryButton, SecondaryButton, StatusChip } from '../../components';
import { attendanceRecords, formatHours } from '../../data';

export default async function AttendanceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = attendanceRecords.find((item) => item.id === id) ?? attendanceRecords[0];

  return (
    <AppShell active="attendance">
      <PageHeader
        title={`${record.worker} / ${record.date}`}
        description={`${record.customer} - ${record.project}`}
        action={<SecondaryButton href="/attendance">一覧へ戻る</SecondaryButton>}
      />
      <div className="detail-grid">
        <section className="table-panel">
          <table className="data-table">
            <tbody>
              <tr>
                <td>出勤</td>
                <td>{record.clockIn}</td>
              </tr>
              <tr>
                <td>退勤</td>
                <td>{record.clockOut}</td>
              </tr>
              <tr>
                <td>休憩</td>
                <td>{record.breakMinutes}分</td>
              </tr>
              <tr>
                <td>作業時間</td>
                <td>{formatHours(record.workMinutes)}</td>
              </tr>
              <tr>
                <td>状態</td>
                <td>
                  <StatusChip status={record.status} />
                </td>
              </tr>
              <tr>
                <td>承認</td>
                <td>
                  <ApprovalActions />
                </td>
              </tr>
            </tbody>
          </table>
          <div className="inline-actions" style={{ marginTop: 16 }}>
            <PrimaryButton href="/invoices/new">請求明細へ変換</PrimaryButton>
          </div>
        </section>
        <EmptyPreview title="請求明細プレビュー">承認済み出勤だけを集計し、請求書ドラフトへ変換します。</EmptyPreview>
      </div>
    </AppShell>
  );
}
