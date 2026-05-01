import {
  AppShell,
  CalendarStrip,
  FilterButton,
  PageHeader,
  PrimaryButton,
  SearchBox,
  StatusChip,
  Toolbar,
} from '../components';
import { attendanceRecords, formatHours } from '../data';

export default function AttendancePage() {
  const approvedMinutes = attendanceRecords
    .filter((record) => record.status === 'approved')
    .reduce((sum, record) => sum + record.workMinutes, 0);

  return (
    <AppShell active="attendance">
      <PageHeader
        title="出勤情報"
        description="出勤・退勤・休憩・作業時間を証跡として管理し、承認後に請求明細へ変換します。"
        action={<PrimaryButton href="/attendance/import">CSVインポート</PrimaryButton>}
      />

      <section className="kpi-grid">
        <div className="kpi-card green">
          <span>今月出勤率</span>
          <strong>96%</strong>
          <small>承認済み基準</small>
        </div>
        <div className="kpi-card blue">
          <span>承認済み時間</span>
          <strong>{formatHours(approvedMinutes)}</strong>
          <small>請求変換可能</small>
        </div>
        <div className="kpi-card orange">
          <span>未承認</span>
          <strong>{attendanceRecords.filter((record) => record.status === 'pending_approval').length}件</strong>
          <small>承認待ち</small>
        </div>
        <div className="kpi-card red">
          <span>遅刻</span>
          <strong>1件</strong>
          <small>AI確認対象</small>
        </div>
        <div className="kpi-card purple">
          <span>請求候補</span>
          <strong>2件</strong>
          <small>プレビュー作成可</small>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="table-panel">
          <Toolbar>
            <SearchBox placeholder="作業者・案件・日付で検索" />
            <FilterButton />
          </Toolbar>
          <table className="data-table">
            <thead>
              <tr>
                <th>日付</th>
                <th>作業者</th>
                <th>案件</th>
                <th>出勤</th>
                <th>退勤</th>
                <th>作業時間</th>
                <th>状態</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecords.map((record) => (
                <tr key={record.id}>
                  <td>{record.date}</td>
                  <td>{record.worker}</td>
                  <td>{record.project}</td>
                  <td>{record.clockIn}</td>
                  <td>{record.clockOut}</td>
                  <td>{formatHours(record.workMinutes)}</td>
                  <td>
                    <StatusChip status={record.status} />
                  </td>
                  <td>
                    <a className="button secondary compact" href={`/attendance/${record.id}`}>
                      詳細
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <CalendarStrip />
      </div>
    </AppShell>
  );
}
