import { AppShell, MoneyCell, PageHeader, PrimaryButton, StatusChip } from '../components';
import { salesOrders } from '../data';

export default function SalesOrdersPage() {
  return (
    <AppShell active="orders">
      <PageHeader
        title="受注書"
        description="顧客からの注文書を管理し、請求書ドラフトへ変換します。"
        action={<PrimaryButton href="/sales-orders/new">受注書作成</PrimaryButton>}
      />
      <section className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>番号</th>
              <th>顧客</th>
              <th>納品日</th>
              <th>金額</th>
              <th>請求化</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {salesOrders.map((order) => (
              <tr key={order.id}>
                <td>{order.number}</td>
                <td>{order.partner}</td>
                <td>{order.deliveryDate}</td>
                <td>
                  <MoneyCell amount={order.amount} />
                </td>
                <td>
                  <StatusChip status={order.invoiceStatus} />
                </td>
                <td>
                  <a className="button secondary compact" href={`/sales-orders/${order.id}`}>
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
