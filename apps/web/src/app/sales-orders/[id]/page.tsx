import { AppShell, EmptyPreview, MoneyCell, PageHeader, PrimaryButton, SecondaryButton, StatusChip } from '../../components';
import { salesOrders } from '../../data';

export default async function SalesOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = salesOrders.find((item) => item.id === id) ?? salesOrders[0];

  return (
    <AppShell active="orders">
      <PageHeader
        title={order.number}
        description={`${order.partner} からの受注書`}
        action={<SecondaryButton href="/sales-orders">一覧へ戻る</SecondaryButton>}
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
            </tbody>
          </table>
          <div className="inline-actions" style={{ marginTop: 16 }}>
            <PrimaryButton href="/invoices/new">請求書ドラフトへ変換</PrimaryButton>
          </div>
        </section>
        <EmptyPreview title="変換プレビュー">注文書から請求書を作成する前にプレビューと承認を必ず通します。</EmptyPreview>
      </div>
    </AppShell>
  );
}
