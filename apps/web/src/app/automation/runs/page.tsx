import { PlayCircle } from 'lucide-react';
import { AppShell, PageHeader, StatusChip } from '../../components';
import { rpaRuns } from '../../data';

export default function RpaRunsPage() {
  return (
    <AppShell active="automation">
      <PageHeader
        title="RPA Run Logs"
        description="Dry-run logs list planned actions only. No external irreversible action is executed."
      />

      <section className="table-panel">
        <div className="section-heading">
          <PlayCircle size={18} aria-hidden="true" />
          <h2>Run history</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Run</th>
              <th>Job</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Steps</th>
            </tr>
          </thead>
          <tbody>
            {rpaRuns.map((run) => (
              <tr key={run.id}>
                <td>{run.id}</td>
                <td>{run.automationJobId}</td>
                <td>{run.mode}</td>
                <td>
                  <StatusChip status={run.status} />
                </td>
                <td>{run.steps.map((step) => `${step.index}:${step.action}:${step.status}`).join(' / ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
