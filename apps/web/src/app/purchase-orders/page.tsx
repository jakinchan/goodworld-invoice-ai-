import { AppShell, MoneyCell, PageHeader, PrimaryButton, StatusChip } from '../components';
import { purchaseOrders } from '../data';

export default function PurchaseOrdersPage() {
  return (
    <AppShell active="orders">
      <PageHeader
        title="発注書"
        description="外注・仕入先への発注書を管理します。"
        action={<PrimaryButton href="/purchase-orders/new">発注書作成</PrimaryButton>}
      />
      <section className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>番号</th>
              <th>仕入先</th>
              <th>納品日</th>
              <th>金額</th>
              <th>状態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {purchaseOrders.map((order) => (
              <tr key={order.id}>
                <td>{order.number}</td>
                <td>{order.partner}</td>
                <td>{order.deliveryDate}</td>
                <td>
                  <MoneyCell amount={order.amount} />
                </td>
                <td>
                  <StatusChip status={order.status} />
                </td>
                <td>
                  <a className="button secondary compact" href={`/purchase-orders/${order.id}`}>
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
