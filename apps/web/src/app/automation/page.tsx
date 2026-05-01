import { FileText, PlayCircle } from 'lucide-react';
import { AppShell, PageHeader, SecondaryButton, StatusChip } from '../components';
import { automationJobs } from '../data';

export default function AutomationPage() {
  return (
    <AppShell active="automation">
      <PageHeader
        title="Automation Dashboard"
        description="Preview-first automation jobs for documents, email, accounting export, and RPA dry-runs."
        action={<SecondaryButton href="/automation/runs">Run logs</SecondaryButton>}
      />

      <section className="table-panel">
        <div className="section-heading">
          <PlayCircle size={18} aria-hidden="true" />
          <h2>Jobs</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Source</th>
              <th>Target</th>
              <th>Status</th>
              <th>Preview</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {automationJobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <strong>{job.type}</strong>
                  <br />
                  <span>{job.createdAt}</span>
                </td>
                <td>{job.source}</td>
                <td>{job.target}</td>
                <td>
                  <StatusChip status={job.status} />
                </td>
                <td>
                  <FileText size={15} aria-hidden="true" /> {job.preview}
                </td>
                <td>
                  <SecondaryButton href={`/automation/jobs/${job.id}`}>Open</SecondaryButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
