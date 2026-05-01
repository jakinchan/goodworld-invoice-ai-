import { AlertTriangle, CheckCircle2, FileSearch, ShieldCheck } from 'lucide-react';
import {
  AppShell,
  ConfirmedApprovalActions,
  KpiCard,
  MoneyCell,
  PageHeader,
  SecondaryButton,
  StatusChip,
} from '../components';
import { approvalQueue, formatJPY, type ApprovalItem } from '../data';

const targetLabels: Record<ApprovalItem['target'], string> = {
  invoice: 'Invoice',
  purchase_order: 'Purchase order',
  sales_order: 'Sales order',
  attendance_record: 'Attendance',
  document_generation: 'Document preview',
  email_generation: 'Email preview',
  accounting_export: 'Accounting export',
  rpa_run: 'RPA dry-run',
};

const targetCountsInitial: Record<ApprovalItem['target'], number> = {
  invoice: 0,
  purchase_order: 0,
  sales_order: 0,
  attendance_record: 0,
  document_generation: 0,
  email_generation: 0,
  accounting_export: 0,
  rpa_run: 0,
};

export default function ApprovalQueuePage() {
  const pendingItems = approvalQueue.filter((item) => item.status === 'pending');
  const criticalItems = pendingItems.filter((item) => item.priority === 'critical');
  const moneyWaiting = pendingItems.reduce((sum, item) => sum + (item.amount ?? 0), 0);
  const targetCounts = approvalQueue.reduce<Record<ApprovalItem['target'], number>>(
    (counts, item) => ({ ...counts, [item.target]: counts[item.target] + 1 }),
    targetCountsInitial
  );

  return (
    <AppShell active="approval_queue">
      <PageHeader
        title="Approval Queue"
        description="Review previews, generated artifacts, accounting exports, and RPA dry-runs before any irreversible action."
        action={<SecondaryButton href="/dashboard#approvals">Dashboard summary</SecondaryButton>}
      />

      <section className="kpi-grid">
        <KpiCard label="Pending approvals" value={`${pendingItems.length}`} note="one shared queue" tone="purple" />
        <KpiCard label="Critical reviews" value={`${criticalItems.length}`} note="external or accounting action" tone="red" />
        <KpiCard label="Amount waiting" value={formatJPY(moneyWaiting)} note="invoice / order / export" tone="orange" />
        <KpiCard label="Preview required" value="8" note="no auto send or final submit" tone="blue" />
        <KpiCard label="Audit events" value="append-only" note="decision trail preserved" tone="green" />
      </section>

      <div className="approval-layout">
        <section className="approval-card-list" aria-label="Approval queue">
          {approvalQueue.map((item) => {
            const priority = item.priority ?? 'normal';

            return (
              <article className="approval-card" key={item.id}>
                <div className="approval-card-main">
                  <div className="approval-meta">
                    <StatusChip status={item.status} />
                    <span className={`priority-chip ${priority}`}>{priority}</span>
                    <span>{targetLabels[item.target]}</span>
                    <span>{item.submittedAt}</span>
                  </div>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <div className="approval-facts">
                    <span>Requester: {item.requester}</span>
                    <span>Audit: {item.auditEvent}</span>
                    {item.amount ? (
                      <span>
                        Amount: <MoneyCell amount={item.amount} />
                      </span>
                    ) : null}
                  </div>
                  <div className="approval-risk">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <span>{item.risk}</span>
                  </div>
                </div>

                <aside className="approval-card-actions">
                  <SecondaryButton href={item.previewHref ?? '/dashboard'}>Open preview</SecondaryButton>
                  <ConfirmedApprovalActions confirmationLabel={item.confirmation} />
                </aside>
              </article>
            );
          })}
        </section>

        <aside className="approval-side">
          <section className="panel">
            <div className="section-heading">
              <ShieldCheck size={18} aria-hidden="true" />
              <h2>Required controls</h2>
            </div>
            <ul className="control-list">
              <li>Approve and reject submit buttons require the confirm checkbox.</li>
              <li>AI drafts can only move work into preview or approval states.</li>
              <li>Email send, accounting CSV finalization, and RPA final submit stay blocked.</li>
              <li>Every decision maps to an append-only audit event.</li>
            </ul>
          </section>

          <section className="panel">
            <div className="section-heading">
              <FileSearch size={18} aria-hidden="true" />
              <h2>Queue coverage</h2>
            </div>
            <div className="approval-type-grid">
              {(Object.keys(targetLabels) as ApprovalItem['target'][]).map((target) => (
                <div className="approval-type" key={target}>
                  <span>{targetLabels[target]}</span>
                  <strong>{targetCounts[target]}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="section-heading">
              <CheckCircle2 size={18} aria-hidden="true" />
              <h2>API contract</h2>
            </div>
            <p className="muted-copy">
              Approval action APIs require <code>confirm: true</code> and accept <code>Idempotency-Key</code>.
              Rejections keep the same confirmation requirement and write audit logs.
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
