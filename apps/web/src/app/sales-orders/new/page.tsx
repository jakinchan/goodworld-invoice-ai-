import { AppShell, EmptyPreview, PageHeader, PrimaryButton, SecondaryButton } from '../../components';

export default function NewSalesOrderPage() {
  return (
    <AppShell active="orders">
      <PageHeader
        title="受注書作成"
        description="顧客注文を登録し、請求書ドラフトへの変換候補を作成します。"
        action={<SecondaryButton href="/sales-orders">一覧へ戻る</SecondaryButton>}
      />
      <div className="detail-grid">
        <section className="table-panel">
          <div className="form-grid">
            <label className="form-field">
              顧客
              <input defaultValue="株式会社サンプル" />
            </label>
            <label className="form-field">
              受注番号
              <input defaultValue="SO-DRAFT-2026-0003" />
            </label>
            <label className="form-field">
              注文日
              <input type="date" defaultValue="2026-05-01" />
            </label>
            <label className="form-field">
              納品日
              <input type="date" defaultValue="2026-05-31" />
            </label>
            <label className="form-field">
              請求変換
              <select defaultValue="preview">
                <option value="preview">プレビューのみ作成</option>
                <option value="approval">承認申請まで</option>
              </select>
            </label>
          </div>
          <div className="inline-actions" style={{ marginTop: 16 }}>
            <PrimaryButton href="/sales-orders/so_demo_001">保存してプレビュー</PrimaryButton>
          </div>
        </section>
        <EmptyPreview title="請求書変換候補">金額差異を検知した場合は自動送付せず停止します。</EmptyPreview>
      </div>
    </AppShell>
  );
}
