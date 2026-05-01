import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportYayoiCsv, toYayoiCsvRow, validateYayoiColumnCount } from './accounting/yayoiCsvExporter';
import { generateDocumentDraft } from './automation/documentGenerator';
import { generateJapaneseBusinessEmail } from './automation/emailGenerator';
import { calculateNextMonthlyRun } from './automation/recurringRule';
import { createApiApp, signWebhookPayload, verifyWebhookSignature } from './index';

async function json(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

describe('GoodWorld Invoice AI API', () => {
  it('returns Stripe-style list resources with cursor pagination', async () => {
    const app = createApiApp();

    const first = await app.request('/v1/invoices?limit=1');
    assert.equal(first.status, 200);
    const firstBody = await json(first);
    assert.equal(firstBody.object, 'list');
    assert.equal(firstBody.url, '/v1/invoices');
    assert.equal(firstBody.has_more, true);

    const firstData = firstBody.data as Array<Record<string, unknown>>;
    assert.equal(firstData.length, 1);
    assert.equal(firstData[0].object, 'invoice');
    assert.equal(typeof firstData[0].created, 'number');
    assert.equal(typeof firstData[0].updated, 'number');
    assert.deepEqual(firstData[0].metadata, {});

    const second = await app.request(`/v1/invoices?limit=1&starting_after=${firstData[0].id}`);
    const secondBody = await json(second);
    const secondData = secondBody.data as Array<Record<string, unknown>>;
    assert.equal(secondData.length, 1);
    assert.notEqual(secondData[0].id, firstData[0].id);
  });

  it('returns Stripe-style errors for missing resources', async () => {
    const app = createApiApp();

    const response = await app.request('/v1/invoices/inv_missing');
    assert.equal(response.status, 404);
    const body = await json(response);
    const error = body.error as Record<string, unknown>;
    assert.equal(error.type, 'invalid_request_error');
    assert.equal(error.code, 'resource_missing');
  });

  it('replays idempotent POST responses and rejects key reuse with different parameters', async () => {
    const app = createApiApp();
    const init = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem_invoice_create_001',
      },
      body: JSON.stringify({
        customer_id: 'cus_sample',
        number: 'INV-IDEMPOTENT-001',
        subtotal_amount: 50000,
        metadata: { source: 'test' },
      }),
    };

    const created = await app.request('/v1/invoices', init);
    assert.equal(created.status, 201);
    const createdBody = await json(created);

    const replayed = await app.request('/v1/invoices', init);
    assert.equal(replayed.status, 201);
    const replayedBody = await json(replayed);
    assert.equal(replayedBody.id, createdBody.id);
    assert.deepEqual(replayedBody, createdBody);

    const conflict = await app.request('/v1/invoices', {
      ...init,
      body: JSON.stringify({ customer_id: 'cus_sample', number: 'INV-IDEMPOTENT-CHANGED' }),
    });
    assert.equal(conflict.status, 409);
    const conflictBody = await json(conflict);
    const error = conflictBody.error as Record<string, unknown>;
    assert.equal(error.type, 'idempotency_error');
    assert.equal(error.code, 'idempotency_key_reuse');
  });

  it('writes audit logs for idempotent creates', async () => {
    const app = createApiApp();

    await app.request('/v1/purchase_orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem_po_create_001',
      },
      body: JSON.stringify({
        vendor_id: 'cus_vendor',
        number: 'PO-IDEMPOTENT-001',
        total_amount: 120000,
      }),
    });

    const logs = await app.request('/v1/audit_logs?limit=1');
    const body = await json(logs);
    const data = body.data as Array<Record<string, unknown>>;
    assert.equal(data[0].action, 'purchase_order.created');
    assert.equal(data[0].idempotency_key, 'idem_po_create_001');

    const filtered = await app.request('/v1/audit_logs?action=purchase_order.created&target_object=purchase_order');
    const filteredBody = await json(filtered);
    const filteredData = filteredBody.data as Array<Record<string, unknown>>;
    assert.ok(filteredData.length >= 1);
    assert.equal(filteredData[0].action, 'purchase_order.created');
    assert.equal(filteredData[0].target_object, 'purchase_order');
  });

  it('requires confirmation before approval and approval before running automation jobs', async () => {
    const app = createApiApp();

    const blockedApproval = await app.request('/v1/automation_jobs/autojob_demo_001/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_approve_blocked' },
      body: JSON.stringify({ approved_by: 'usr_owner' }),
    });
    assert.equal(blockedApproval.status, 409);

    const blockedRun = await app.request('/v1/automation_jobs/autojob_demo_001/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_run_blocked' },
      body: JSON.stringify({}),
    });
    assert.equal(blockedRun.status, 409);

    const approved = await app.request('/v1/automation_jobs/autojob_demo_001/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_approve_ok' },
      body: JSON.stringify({ confirm: true, approved_by: 'usr_owner' }),
    });
    assert.equal(approved.status, 200);

    const run = await app.request('/v1/automation_jobs/autojob_demo_001/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_run_ok' },
      body: JSON.stringify({}),
    });
    assert.equal(run.status, 200);

    const runs = await app.request('/v1/rpa_runs?limit=1');
    const runsBody = await json(runs);
    const data = runsBody.data as Array<Record<string, unknown>>;
    assert.equal(data[0].object, 'rpa_run');
    assert.equal(data[0].mode, 'dry_run');
  });

  it('generates preview-only document and email drafts', () => {
    const document = generateDocumentDraft({
      documentType: 'invoice',
      customerName: 'Sample Customer',
      issueDate: '2026-05-01',
      dueDate: '2026-05-31',
      lineItems: [{ name: 'Implementation', quantity: 2, unitPrice: 50000, taxRate: 0.1 }],
      metadata: { source: 'test' },
    });

    assert.equal(document.object, 'generated_document');
    assert.equal(document.status, 'draft');
    assert.equal(document.total, 110000);

    const email = generateJapaneseBusinessEmail({
      emailType: 'invoice_delivery',
      customerName: 'Sample Customer',
      documentNo: 'INV-2026-0003',
      amount: 110000,
      dueDate: '2026-05-31',
    });

    assert.equal(email.object, 'generated_email');
    assert.equal(email.status, 'draft');
    assert.equal(email.requires_approval, true);
    assert.match(email.subject, /INV-2026-0003/);
  });

  it('validates Yayoi CSV 25 and 27 column exports', () => {
    const row = {
      identifierFlag: '2000' as const,
      transactionDate: '2026/05/01',
      debitAccount: '売掛金',
      debitTaxCategory: '対象外',
      debitAmount: 110000,
      creditAccount: '売上高',
      creditTaxCategory: '課税売上10%',
      creditAmount: 110000,
      description: 'INV-2026-0003',
    };

    const row25 = toYayoiCsvRow(row, 25);
    const row27 = toYayoiCsvRow(row, 27);
    validateYayoiColumnCount(row25, 25);
    validateYayoiColumnCount(row27, 27);
    assert.equal(exportYayoiCsv([row], 27).trim().split('\n').length, 1);
    assert.throws(() => validateYayoiColumnCount(row25, 27), /column count mismatch/);
  });

  it('creates recurring rules and accounting exports as approval-required previews', async () => {
    const nextRunAt = calculateNextMonthlyRun(new Date('2026-05-02T00:00:00'), 10, 9);
    const nextRunDate = new Date(nextRunAt);
    assert.equal(nextRunDate.getDate(), 10);
    assert.equal(nextRunDate.getHours(), 9);

    const app = createApiApp();
    const recurring = await app.request('/v1/recurring_rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_recurring_rule' },
      body: JSON.stringify({
        name: 'Monthly invoice preview',
        resource_type: 'invoice',
        frequency: 'monthly',
        day_of_month: 10,
        next_run_at: '2026-05-10T09:00:00.000Z',
      }),
    });
    assert.equal(recurring.status, 201);

    const accountingExport = await app.request('/v1/accounting_exports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_accounting_export' },
      body: JSON.stringify({
        columns: 27,
        period_start: '2026-05-01',
        period_end: '2026-05-31',
        line_count: 1,
      }),
    });
    assert.equal(accountingExport.status, 201);
    const accountingExportBody = await json(accountingExport);
    assert.equal(accountingExportBody.object, 'accounting_export');
    assert.equal(accountingExportBody.status, 'requires_approval');
    assert.equal(accountingExportBody.requires_approval, true);
  });

  it('requires confirmation for approval decisions and API key revocation', async () => {
    const app = createApiApp();

    const blockedApproval = await app.request('/v1/approvals/appr_demo_001/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_approval_confirm' },
      body: JSON.stringify({}),
    });
    assert.equal(blockedApproval.status, 409);

    const approved = await app.request('/v1/approvals/appr_demo_001/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_approval_ok' },
      body: JSON.stringify({ confirm: true }),
    });
    assert.equal(approved.status, 200);
    const approvedBody = await json(approved);
    assert.equal(approvedBody.status, 'approved');

    const approvalForReject = await app.request('/v1/approvals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_create_reject_approval' },
      body: JSON.stringify({
        target_object: 'purchase_order',
        target_id: 'po_demo_001',
        approver_id: 'usr_owner',
      }),
    });
    assert.equal(approvalForReject.status, 201);
    const approvalForRejectBody = await json(approvalForReject);
    const approvalForRejectId = String(approvalForRejectBody.id);

    const blockedReject = await app.request(`/v1/approvals/${approvalForRejectId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_reject_confirm' },
      body: JSON.stringify({ comment: 'Needs revision' }),
    });
    assert.equal(blockedReject.status, 409);

    const rejected = await app.request(`/v1/approvals/${approvalForRejectId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_reject_ok' },
      body: JSON.stringify({ confirm: true, comment: 'Needs revision' }),
    });
    assert.equal(rejected.status, 200);
    const rejectedBody = await json(rejected);
    assert.equal(rejectedBody.status, 'rejected');

    const createdKey = await app.request('/v1/api_keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_create_key' },
      body: JSON.stringify({ name: 'Scoped key', scopes: ['invoices:read'] }),
    });
    assert.equal(createdKey.status, 201);
    const createdKeyBody = await json(createdKey);
    assert.equal(createdKeyBody.object, 'api_key');
    assert.equal(typeof createdKeyBody.key_prefix, 'string');
    assert.equal(createdKeyBody.secret_stored, true);
    assert.equal('key_hash' in createdKeyBody, false);

    const revoked = await app.request('/v1/api_keys/ak_demo_001/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_revoke_key' },
      body: JSON.stringify({ confirm: true }),
    });
    assert.equal(revoked.status, 200);
    const revokedBody = await json(revoked);
    assert.equal(revokedBody.status, 'revoked');

    const logs = await app.request('/v1/audit_logs?limit=5');
    const logsBody = await json(logs);
    const actions = (logsBody.data as Array<Record<string, unknown>>).map((record) => record.action);
    assert.ok(actions.includes('approval.approved'));
    assert.ok(actions.includes('approval.rejected'));
  });

  it('signs and verifies webhook payloads', async () => {
    const payload = JSON.stringify({ id: 'evt_test', object: 'event' });
    const header = signWebhookPayload(payload, 'whsec_test', 1_700_000_000);

    assert.equal(verifyWebhookSignature(payload, header, 'whsec_test', 300, 1_700_000_001), true);
    assert.equal(verifyWebhookSignature(payload, header, 'wrong_secret', 300, 1_700_000_001), false);

    const app = createApiApp();
    const response = await app.request('/v1/webhook_endpoints/we_demo_001/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem_webhook_test' },
      body: JSON.stringify({ secret: 'whsec_demo' }),
    });
    assert.equal(response.status, 200);
    const body = await json(response);
    assert.equal(body.object, 'webhook_test');
    assert.equal(body.signature_verified, true);
  });
});
