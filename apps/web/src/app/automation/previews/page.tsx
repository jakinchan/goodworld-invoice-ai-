import { FileText, MailCheck } from 'lucide-react';
import { AppShell, EmptyPreview, PageHeader, SecondaryButton } from '../../components';

export default function AutomationPreviewsPage() {
  return (
    <AppShell active="automation">
      <PageHeader
        title="Generated Previews"
        description="Documents and emails are generated as drafts first, then moved into approval."
        action={<SecondaryButton href="/approvals">Approval queue</SecondaryButton>}
      />

      <div className="dashboard-grid">
        <EmptyPreview title="Invoice PDF preview">
          <FileText size={18} aria-hidden="true" /> INV-2026-0003 preview is ready. Sending is blocked until approval.
        </EmptyPreview>
        <EmptyPreview title="Estimate preview">
          <FileText size={18} aria-hidden="true" /> Estimate drafts can be converted to order or invoice only after approval.
        </EmptyPreview>
        <EmptyPreview title="Order document preview">
          <FileText size={18} aria-hidden="true" /> Purchase and sales order documents remain preview artifacts before approval.
        </EmptyPreview>
        <EmptyPreview title="Email preview">
          <MailCheck size={18} aria-hidden="true" /> Invoice delivery and reminder emails remain draft previews.
        </EmptyPreview>
      </div>
    </AppShell>
  );
}
