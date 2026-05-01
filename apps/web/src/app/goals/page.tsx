import { ClipboardList } from 'lucide-react';
import { AppShell, PageHeader, StatusChip } from '../components';

const goalRows = [
  ['APP-001', 'Approval queue', 'done'],
  ['AI-001', 'AI Assistant panel', 'done'],
  ['AUTH-001', 'API key management', 'done'],
  ['WEBHOOK-001', 'Webhook endpoint management', 'done'],
  ['AUDIT-001', 'Audit log viewer', 'done'],
  ['RPA-002', 'RPA dry-run', 'done'],
  ['UI-002', 'RPA screens', 'done'],
];

export default function GoalsPage() {
  return (
    <AppShell active="goals">
      <PageHeader
        title="Goal Progress"
        description="Operational view of the goal loop checklist and implementation status."
      />

      <section className="table-panel">
        <div className="section-heading">
          <ClipboardList size={18} aria-hidden="true" />
          <h2>Current batch</h2>
        </div>
        <table className="data-table">
          <tbody>
            {goalRows.map(([id, title, status]) => (
              <tr key={id}>
                <td>{id}</td>
                <td>{title}</td>
                <td>
                  <StatusChip status={status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
