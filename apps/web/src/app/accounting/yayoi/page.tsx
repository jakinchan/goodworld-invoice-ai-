import { FileText, ShieldCheck } from 'lucide-react';
import { AppShell, ConfirmedApprovalActions, PageHeader, StatusChip } from '../../components';
import { yayoiExports } from '../../data';

export default function YayoiAccountingPage() {
  return (
    <AppShell active="accounting">
      <PageHeader
        title="Yayoi CSV Export"
        description="CSV export requires mapping confirmation, 25/27-column validation, and human approval."
      />

      <div className="management-layout">
        <section className="table-panel">
          <div className="section-heading">
            <FileText size={18} aria-hidden="true" />
            <h2>Exports</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Export</th>
                <th>Period</th>
                <th>Columns</th>
                <th>Mappings</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {yayoiExports.map((item) => (
                <tr key={item.id}>
                  <td>{item.format}</td>
                  <td>{item.period}</td>
                  <td>{item.columns}</td>
                  <td>{item.mappings.join(', ')}</td>
                  <td>
                    <StatusChip status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <aside className="panel">
          <div className="section-heading">
            <ShieldCheck size={18} aria-hidden="true" />
            <h2>Approval required</h2>
          </div>
          <ConfirmedApprovalActions confirmationLabel="confirm: column count and account mappings were reviewed" />
        </aside>
      </div>
    </AppShell>
  );
}
