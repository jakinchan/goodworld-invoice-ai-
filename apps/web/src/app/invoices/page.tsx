import {
  AppShell,
  FilterButton,
  MoneyCell,
  PageHeader,
  PrimaryButton,
  SearchBox,
  StatusChip,
  Toolbar,
} from '../components';
import { invoices } from '../data';

export default function InvoicesPage() {
  return (
    <AppShell active="invoices">
      <PageHeader
        title="請求書"
        description="検索、状態管理、プレビュー、承認依頼までを一覧から操作します。"
        action={<PrimaryButton href="/invoices/new">請求書作成</PrimaryButton>}
      />
      <section className="table-panel">
        <Toolbar>
          <SearchBox placeholder="請求番号・取引先・メモで検索" />
          <FilterButton />
        </Toolbar>
        <table className="data-table">
          <thead>
            <tr>
              <th>請求番号</th>
              <th>取引先</th>
              <th>請求日</th>
              <th>支払期限</th>
              <th>金額</th>
              <th>ステータス</th>
              <th>入金</th>
              <th>送付</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>
                  <a href={`/invoices/${invoice.id}`}>{invoice.number}</a>
                </td>
                <td>{invoice.customer}</td>
                <td>{invoice.issueDate}</td>
                <td>{invoice.dueDate}</td>
                <td>
                  <MoneyCell amount={invoice.amount} />
                </td>
                <td>
                  <StatusChip status={invoice.status} />
                </td>
                <td>
                  <StatusChip status={invoice.paymentStatus} />
                </td>
                <td>
                  <StatusChip status={invoice.deliveryStatus} />
                </td>
                <td>
                  <a className="button secondary compact" href={`/invoices/${invoice.id}`}>
                    詳細
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
