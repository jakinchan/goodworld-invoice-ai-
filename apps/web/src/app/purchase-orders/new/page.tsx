import { AppShell, EmptyPreview, PageHeader, PrimaryButton, SecondaryButton } from '../../components';

export default function NewPurchaseOrderPage() {
  return (
    <AppShell active="orders">
      <PageHeader
        title="発注書作成"
        description="仕入先、納品条件、明細を入力し、承認前プレビューを作成します。"
        action={<SecondaryButton href="/purchase-orders">一覧へ戻る</SecondaryButton>}
      />
      <div className="detail-grid">
        <section className="table-panel">
          <div className="form-grid">
            <label className="form-field">
              仕入先
              <input defaultValue="株式会社仕入先A" />
            </label>
            <label className="form-field">
              発注番号
              <input defaultValue="PO-DRAFT-2026-0003" />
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
              明細
              <textarea defaultValue="開発支援 1式 120,000円" />
            </label>
          </div>
          <div className="inline-actions" style={{ marginTop: 16 }}>
            <PrimaryButton href="/purchase-orders/po_demo_001">プレビューして承認へ</PrimaryButton>
          </div>
        </section>
        <EmptyPreview title="発注書プレビュー">PDF生成後に承認者へ回します。外部送信は承認後のみ可能です。</EmptyPreview>
      </div>
    </AppShell>
  );
}
