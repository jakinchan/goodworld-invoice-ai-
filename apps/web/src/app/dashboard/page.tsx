import {
  AppShell,
  ConfirmedApprovalActions,
  DashboardChart,
  KpiCard,
  MoneyCell,
  PageHeader,
  PrimaryButton,
  QuickActions,
  StatusChip,
} from '../components';
import {
  approvalQueue,
  attendanceRecords,
  formatHours,
  formatJPY,
  invoices,
  purchaseOrders,
  salesOrders,
} from '../data';

export default function DashboardPage() {
  const monthlyInvoiceAmount = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const unpaidAmount = invoices
    .filter((invoice) => invoice.paymentStatus === 'unpaid')
    .reduce((sum, invoice) => sum + invoice.amount, 0);
  const overdueAmount = invoices
    .filter((invoice) => invoice.status === 'overdue')
    .reduce((sum, invoice) => sum + invoice.amount, 0);
  const pendingApprovals = approvalQueue.filter((approval) => approval.status === 'pending').length;

  return (
    <AppShell active="dashboard">
      <PageHeader
        title="業務ダッシュボード"
        description="請求、注文、出勤、承認、AI生成プレビューを一つの業務OSとして管理します。"
        action={<PrimaryButton href="/invoices/new">請求書を作成</PrimaryButton>}
      />

      <section className="kpi-grid">
        <KpiCard label="今月の請求額" value={formatJPY(monthlyInvoiceAmount)} note="3 invoices" tone="blue" />
        <KpiCard label="未入金額" value={formatJPY(unpaidAmount)} note="送付済みと承認待ち" tone="orange" />
        <KpiCard label="入金予定額" value={formatJPY(264000)} note="今月末予定" tone="green" />
        <KpiCard label="期限超過" value={formatJPY(overdueAmount)} note="1 invoice" tone="red" />
        <KpiCard label="承認待ち" value={`${pendingApprovals}件`} note="重要操作は確認必須" tone="purple" />
      </section>

      <QuickActions />

      <div className="dashboard-grid">
        <div className="stack">
          <DashboardChart />

          <section className="table-panel">
            <div className="section-heading">
              <h2>未入金請求書</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>請求番号</th>
                  <th>取引先</th>
                  <th>期限</th>
                  <th>金額</th>
                  <th>状態</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.number}</td>
                    <td>{invoice.customer}</td>
                    <td>{invoice.dueDate}</td>
                    <td>
                      <MoneyCell amount={invoice.amount} />
                    </td>
                    <td>
                      <StatusChip status={invoice.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className="stack">
          <section className="table-panel" id="approvals">
            <div className="section-heading">
              <h2>承認フロー待ち</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>対象</th>
                  <th>申請</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {approvalQueue.map((approval) => (
                  <tr key={approval.id}>
                    <td>{approval.target}</td>
                    <td>
                      <strong>{approval.title}</strong>
                      <br />
                      <span>{approval.amount ? formatJPY(approval.amount) : approval.requester}</span>
                    </td>
                    <td>
                      <ConfirmedApprovalActions compact confirmationLabel="confirm: reviewed" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="table-panel">
            <div className="section-heading">
              <h2>注文・出勤サマリー</h2>
            </div>
            <table className="data-table">
              <tbody>
                <tr>
                  <td>発注書</td>
                  <td>{purchaseOrders.length}件</td>
                  <td>{formatJPY(purchaseOrders.reduce((sum, order) => sum + order.amount, 0))}</td>
                </tr>
                <tr>
                  <td>受注書</td>
                  <td>{salesOrders.length}件</td>
                  <td>{formatJPY(salesOrders.reduce((sum, order) => sum + order.amount, 0))}</td>
                </tr>
                <tr>
                  <td>出勤承認待ち</td>
                  <td>{attendanceRecords.filter((record) => record.status === 'pending_approval').length}件</td>
                  <td>{formatHours(attendanceRecords.reduce((sum, record) => sum + record.workMinutes, 0))}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
