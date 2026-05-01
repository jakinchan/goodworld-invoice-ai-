import { ShieldCheck } from 'lucide-react';
import { AppShell, FilterButton, PageHeader, SearchBox } from '../components';
import { auditLogs } from '../data';

export default function AuditLogsPage() {
  return (
    <AppShell active="audit">
      <PageHeader
        title="Audit Log Viewer"
        description="Append-only operational history for approvals, generated artifacts, API keys, webhooks, and invoice changes."
      />

      <section className="table-panel">
        <div className="section-heading">
          <ShieldCheck size={18} aria-hidden="true" />
          <h2>Append-only logs</h2>
        </div>
        <div className="toolbar">
          <SearchBox placeholder="Filter by action, actor, or target..." />
          <FilterButton />
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Created</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Target</th>
              <th>Request</th>
              <th>Idempotency</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td>{log.createdAt}</td>
                <td>{log.actor}</td>
                <td>
                  <strong>{log.action}</strong>
                </td>
                <td>
                  {log.targetObject}
                  <br />
                  <span>{log.targetId}</span>
                </td>
                <td>{log.requestId}</td>
                <td>{log.idempotencyKey ?? 'none'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
