import { AppShell, ApprovalActions, EmptyPreview, MoneyCell, PageHeader, SecondaryButton, StatusChip } from '../../components';
import { purchaseOrders } from '../../data';

export default async function PurchaseOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = purchaseOrders.find((item) => item.id === id) ?? purchaseOrders[0];

  return (
    <AppShell active="orders">
      <PageHeader
        title={order.number}
        description={`${order.partner} への発注書`}
        action={<SecondaryButton href="/purchase-orders">一覧へ戻る</SecondaryButton>}
      />
      <div className="detail-grid">
        <section className="table-panel">
          <table className="data-table">
            <tbody>
              <tr>
                <td>状態</td>
                <td>
                  <StatusChip status={order.status} />
                </td>
              </tr>
              <tr>
                <td>注文日</td>
                <td>{order.orderDate}</td>
              </tr>
              <tr>
                <td>納品日</td>
                <td>{order.deliveryDate}</td>
              </tr>
              <tr>
                <td>金額</td>
                <td>
                  <MoneyCell amount={order.amount} />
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
        </section>
        <EmptyPreview title="発注書PDF">承認後に送付できます。AIは送付を代行しません。</EmptyPreview>
      </div>
    </AppShell>
  );
}
