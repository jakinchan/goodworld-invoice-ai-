import {
  AppShell,
  EmptyPreview,
  IconLabel,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusChip,
} from '../../components';
import { FileText, ShieldCheck } from 'lucide-react';

export default function NewInvoicePage() {
  return (
    <AppShell active="invoices">
      <PageHeader
        title="請求書作成"
        description="手入力、注文書、出勤情報から請求書ドラフトを作成します。送付前に必ずプレビューと承認を通します。"
        action={<SecondaryButton href="/invoices">一覧へ戻る</SecondaryButton>}
      />

      <div className="detail-grid">
        <section className="table-panel">
          <div className="section-heading">
            <FileText size={18} aria-hidden="true" />
            <h2>基本情報</h2>
          </div>
          <div className="form-grid">
            <label className="form-field">
              入力元
              <select defaultValue="attendance">
                <option value="manual">手入力</option>
                <option value="sales_order">受注書から作成</option>
                <option value="attendance">出勤情報から作成</option>
              </select>
            </label>
            <label className="form-field">
              取引先
              <input defaultValue="株式会社サンプル" />
            </label>
            <label className="form-field">
              請求日
              <input type="date" defaultValue="2026-05-01" />
            </label>
            <label className="form-field">
              支払期限
              <input type="date" defaultValue="2026-05-31" />
            </label>
            <label className="form-field">
              請求番号
              <input defaultValue="INV-DRAFT-2026-0004" />
            </label>
            <label className="form-field">
              件名
              <input defaultValue="GoodWorld保守業務 2026年5月分" />
            </label>
          </div>

          <div className="section-heading" style={{ marginTop: 18 }}>
            <h2>明細</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>内容</th>
                <th>数量</th>
                <th>単価</th>
                <th>税率</th>
                <th>金額</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>SES作業時間 8.1h</td>
                <td>8.1</td>
                <td>10,000</td>
                <td>10%</td>
                <td>81,000</td>
              </tr>
              <tr>
                <td>月次固定保守</td>
                <td>1</td>
                <td>120,000</td>
                <td>10%</td>
                <td>120,000</td>
              </tr>
            </tbody>
          </table>

          <div className="inline-actions" style={{ marginTop: 16 }}>
            <PrimaryButton href="/invoices/inv_demo_003">
              <IconLabel icon={<ShieldCheck size={16} />}>保存して承認へ</IconLabel>
            </PrimaryButton>
            <SecondaryButton href="/invoices">下書き保存</SecondaryButton>
          </div>
        </section>

        <EmptyPreview title="AIチェック結果">
          <IconLabel icon={<ShieldCheck size={16} />}>登録番号、税率、支払期限、金額差異を確認済み</IconLabel>
          <br />
          <StatusChip status="previewed" /> PDF とメールは承認前のプレビューとして保持されます。
        </EmptyPreview>
      </div>
    </AppShell>
  );
}
