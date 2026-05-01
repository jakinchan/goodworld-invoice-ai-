import {
  AppShell,
  CalendarStrip,
  FilterButton,
  MoneyCell,
  PageHeader,
  PrimaryButton,
  QuickActions,
  SearchBox,
  StatusChip,
  Toolbar,
} from '../components';
import { attendanceRecords, formatHours, purchaseOrders, salesOrders } from '../data';

export default function OrdersPage() {
  return (
    <AppShell active="orders">
      <PageHeader
        title="注文書・出勤統合"
        description="発注、受注、出勤証跡を請求書生成までつなげます。"
        action={<PrimaryButton href="/sales-orders/new">受注書を作成</PrimaryButton>}
      />

      <QuickActions />

      <div className="dashboard-grid">
        <section className="table-panel">
          <Toolbar>
            <SearchBox placeholder="注文番号・取引先で検索" />
            <FilterButton />
          </Toolbar>
          <div className="section-heading">
            <h2>発注書一覧</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>番号</th>
                <th>仕入先</th>
                <th>注文日</th>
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
                  <td>{order.orderDate}</td>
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

          <div className="section-heading" style={{ marginTop: 20 }}>
            <h2>受注書一覧</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>番号</th>
                <th>顧客</th>
                <th>注文日</th>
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
                  <td>{order.orderDate}</td>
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

        <div className="stack">
          <section className="table-panel">
            <div className="section-heading">
              <h2>出勤状況</h2>
            </div>
            <table className="data-table">
              <tbody>
                {attendanceRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{record.worker}</td>
                    <td>{formatHours(record.workMinutes)}</td>
                    <td>
                      <StatusChip status={record.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <CalendarStrip />
        </div>
      </div>
    </AppShell>
  );
}
