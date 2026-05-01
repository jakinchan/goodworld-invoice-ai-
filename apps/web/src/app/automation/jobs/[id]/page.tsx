import { notFound } from 'next/navigation';
import { AlertTriangle, CheckCircle2, FileText, PlayCircle } from 'lucide-react';
import { AppShell, ConfirmedApprovalActions, PageHeader, SecondaryButton, StatusChip } from '../../../components';
import { automationJobs, rpaRuns } from '../../../data';

export default async function AutomationJobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = automationJobs.find((item) => item.id === id);
  if (!job) notFound();

  const runs = rpaRuns.filter((run) => run.automationJobId === job.id);

  return (
    <AppShell active="automation">
      <PageHeader
        title={job.id}
        description={`${job.type} / ${job.source} -> ${job.target}`}
        action={<SecondaryButton href="/automation">Automation dashboard</SecondaryButton>}
      />

      <div className="detail-grid">
        <section className="table-panel">
          <div className="section-heading">
            <FileText size={18} aria-hidden="true" />
            <h2>Preview and approval</h2>
          </div>
          <table className="data-table">
            <tbody>
              <tr>
                <td>Status</td>
                <td>
                  <StatusChip status={job.status} />
                </td>
              </tr>
              <tr>
                <td>Preview</td>
                <td>{job.preview}</td>
              </tr>
              <tr>
                <td>Dry-run</td>
                <td>{job.dryRun ? 'enabled' : 'disabled'}</td>
              </tr>
              <tr>
                <td>Approval</td>
                <td>{job.requiresApproval ? 'required before external action' : 'not required'}</td>
              </tr>
            </tbody>
          </table>

          <div className="approval-risk">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>Final submit is blocked unless a later request includes confirmFinalSubmit: true.</span>
          </div>
        </section>

        <aside className="panel">
          <div className="section-heading">
            <CheckCircle2 size={18} aria-hidden="true" />
            <h2>Human decision</h2>
          </div>
          <ConfirmedApprovalActions confirmationLabel="confirm: preview, dry-run plan, and audit event were reviewed" />
        </aside>
      </div>

      <section className="table-panel" style={{ marginTop: 16 }}>
        <div className="section-heading">
          <PlayCircle size={18} aria-hidden="true" />
          <h2>Dry-run steps</h2>
        </div>
        <table className="data-table">
          <tbody>
            {runs.flatMap((run) =>
              run.steps.map((step) => (
                <tr key={`${run.id}-${step.index}`}>
                  <td>{run.id}</td>
                  <td>{step.index}</td>
                  <td>{step.action}</td>
                  <td>
                    <StatusChip status={step.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
