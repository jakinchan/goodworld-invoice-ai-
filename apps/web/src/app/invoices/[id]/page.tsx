import { AppShell, ApprovalActions, EmptyPreview, MoneyCell, PageHeader, SecondaryButton, StatusChip } from '../../components';
import { invoices } from '../../data';

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = invoices.find((item) => item.id === id) ?? invoices[0];

  return (
    <AppShell active="invoices">
      <PageHeader
        title={invoice.number}
        description={`${invoice.customer} / ${invoice.memo}`}
        action={<SecondaryButton href="/invoices">一覧へ戻る</SecondaryButton>}
      />
      <div className="detail-grid">
        <section className="table-panel">
          <table className="data-table">
            <tbody>
              <tr>
                <td>ステータス</td>
                <td>
                  <StatusChip status={invoice.status} />
                </td>
              </tr>
              <tr>
                <td>請求日</td>
                <td>{invoice.issueDate}</td>
              </tr>
              <tr>
                <td>支払期限</td>
                <td>{invoice.dueDate}</td>
              </tr>
              <tr>
                <td>合計</td>
                <td>
                  <MoneyCell amount={invoice.amount} />
                </td>
              </tr>
            </tbody>
          </table>

          <div className="section-heading" style={{ marginTop: 18 }}>
            <h2>明細</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>内容</th>
                <th>数量</th>
                <th>単価</th>
                <th>税</th>
                <th>金額</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>システム開発支援</td>
                <td>1</td>
                <td>240,000</td>
                <td>24,000</td>
                <td>{invoice.amount.toLocaleString('ja-JP')}</td>
              </tr>
            </tbody>
          </table>

          <div className="section-heading" style={{ marginTop: 18 }}>
            <h2>承認・送付履歴</h2>
          </div>
          <table className="data-table">
            <tbody>
              <tr>
                <td>承認申請</td>
                <td>2026-05-01 09:20</td>
                <td>
                  <ApprovalActions />
                </td>
              </tr>
              <tr>
                <td>送付制御</td>
                <td colSpan={2}>承認前のためメール送信不可。プレビューのみ可能です。</td>
              </tr>
            </tbody>
          </table>
        </section>

        <EmptyPreview title="PDF / メールプレビュー">
          PDF、メール本文、弥生仕訳候補はここで確認します。送信・CSV確定は承認後の操作です。
        </EmptyPreview>
      </div>
    </AppShell>
  );
}
