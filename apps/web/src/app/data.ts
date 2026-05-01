export type StatusTone = 'blue' | 'green' | 'orange' | 'red' | 'gray' | 'purple';

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: string;
  paymentStatus: string;
  deliveryStatus: string;
  source: 'manual' | 'sales_order' | 'attendance';
  memo: string;
}

export interface Order {
  id: string;
  type: 'purchase' | 'sales';
  number: string;
  partner: string;
  orderDate: string;
  deliveryDate: string;
  amount: number;
  status: string;
  invoiceStatus: string;
}

export interface AttendanceRecord {
  id: string;
  worker: string;
  customer: string;
  project: string;
  date: string;
  clockIn: string;
  clockOut: string;
  breakMinutes: number;
  workMinutes: number;
  status: string;
}

export interface ApprovalItem {
  id: string;
  target:
    | 'invoice'
    | 'purchase_order'
    | 'sales_order'
    | 'attendance_record'
    | 'document_generation'
    | 'email_generation'
    | 'accounting_export'
    | 'rpa_run';
  title: string;
  requester: string;
  amount?: number;
  status: string;
  submittedAt: string;
  priority?: 'normal' | 'high' | 'critical';
  summary?: string;
  risk?: string;
  confirmation?: string;
  previewHref?: string;
  auditEvent?: string;
}

export const invoices: Invoice[] = [
  {
    id: 'inv_demo_003',
    number: 'INV-2026-0003',
    customer: '株式会社サンプル',
    issueDate: '2026-04-30',
    dueDate: '2026-05-31',
    amount: 264000,
    status: 'pending_approval',
    paymentStatus: 'unpaid',
    deliveryStatus: 'draft',
    source: 'sales_order',
    memo: '受注 SO-2026-0001 から作成された請求書ドラフト',
  },
  {
    id: 'inv_demo_002',
    number: 'INV-2026-0002',
    customer: '株式会社サンプル',
    issueDate: '2026-03-31',
    dueDate: '2026-04-30',
    amount: 198000,
    status: 'overdue',
    paymentStatus: 'unpaid',
    deliveryStatus: 'sent',
    source: 'attendance',
    memo: '4月末で期限超過。督促メールはプレビューまで。',
  },
  {
    id: 'inv_demo_001',
    number: 'INV-2026-0001',
    customer: '株式会社サンプル',
    issueDate: '2026-02-28',
    dueDate: '2026-03-31',
    amount: 110000,
    status: 'sent',
    paymentStatus: 'unpaid',
    deliveryStatus: 'sent',
    source: 'manual',
    memo: '初回請求。入金確認待ち。',
  },
];

export const purchaseOrders: Order[] = [
  {
    id: 'po_demo_001',
    type: 'purchase',
    number: 'PO-2026-0001',
    partner: '株式会社仕入先A',
    orderDate: '2026-04-20',
    deliveryDate: '2026-05-20',
    amount: 88000,
    status: 'approved',
    invoiceStatus: 'not_invoiced',
  },
  {
    id: 'po_demo_002',
    type: 'purchase',
    number: 'PO-2026-0002',
    partner: '株式会社デザインパートナー',
    orderDate: '2026-04-24',
    deliveryDate: '2026-05-24',
    amount: 132000,
    status: 'pending_approval',
    invoiceStatus: 'not_invoiced',
  },
];

export const salesOrders: Order[] = [
  {
    id: 'so_demo_001',
    type: 'sales',
    number: 'SO-2026-0001',
    partner: '株式会社サンプル',
    orderDate: '2026-04-18',
    deliveryDate: '2026-05-18',
    amount: 264000,
    status: 'accepted',
    invoiceStatus: 'draft_created',
  },
  {
    id: 'so_demo_002',
    type: 'sales',
    number: 'SO-2026-0002',
    partner: '華東テック有限公司',
    orderDate: '2026-04-28',
    deliveryDate: '2026-06-15',
    amount: 420000,
    status: 'pending_approval',
    invoiceStatus: 'not_invoiced',
  },
];

export const attendanceRecords: AttendanceRecord[] = [
  {
    id: 'att_demo_001',
    worker: '佐藤 花子',
    customer: '株式会社サンプル',
    project: 'GoodWorld保守',
    date: '2026-04-30',
    clockIn: '09:00',
    clockOut: '18:00',
    breakMinutes: 60,
    workMinutes: 480,
    status: 'approved',
  },
  {
    id: 'att_demo_002',
    worker: '佐藤 花子',
    customer: '株式会社サンプル',
    project: 'GoodWorld保守',
    date: '2026-05-01',
    clockIn: '09:10',
    clockOut: '18:20',
    breakMinutes: 60,
    workMinutes: 490,
    status: 'pending_approval',
  },
  {
    id: 'att_demo_003',
    worker: '王 明',
    customer: '華東テック有限公司',
    project: '越境EC連携',
    date: '2026-05-01',
    clockIn: '10:00',
    clockOut: '19:00',
    breakMinutes: 60,
    workMinutes: 480,
    status: 'draft',
  },
];

export const approvals: ApprovalItem[] = [
  {
    id: 'appr_demo_001',
    target: 'invoice',
    title: 'INV-2026-0003 請求書送付前承認',
    requester: '山田 太郎',
    amount: 264000,
    status: 'pending',
    submittedAt: '2026-05-01 09:20',
  },
  {
    id: 'appr_demo_002',
    target: 'purchase_order',
    title: 'PO-2026-0002 発注承認',
    requester: '山田 太郎',
    amount: 132000,
    status: 'pending',
    submittedAt: '2026-05-01 10:05',
  },
  {
    id: 'appr_demo_003',
    target: 'attendance_record',
    title: '佐藤 花子 2026-05-01 勤怠承認',
    requester: '佐藤 花子',
    status: 'pending',
    submittedAt: '2026-05-01 18:30',
  },
];

export const approvalQueue: ApprovalItem[] = [
  {
    id: 'appr_demo_001',
    target: 'invoice',
    title: 'INV-2026-0003 delivery approval',
    requester: 'Yamada Taro',
    amount: 264000,
    status: 'pending',
    submittedAt: '2026-05-01 09:20',
    priority: 'critical',
    summary: 'Invoice was generated from SO-2026-0001 and is waiting for send approval.',
    risk: 'Customer delivery is blocked until a human confirms the preview.',
    confirmation: 'confirm: invoice preview, amount, recipient, and due date were reviewed',
    previewHref: '/invoices/inv_demo_003',
    auditEvent: 'approval.approved or approval.rejected',
  },
  {
    id: 'appr_demo_002',
    target: 'purchase_order',
    title: 'PO-2026-0002 purchase approval',
    requester: 'Yamada Taro',
    amount: 132000,
    status: 'pending',
    submittedAt: '2026-05-01 10:05',
    priority: 'high',
    summary: 'Purchase order needs approval before it can be sent to the vendor.',
    risk: 'Vendor commitment is blocked; no external send is allowed from the AI panel.',
    confirmation: 'confirm: vendor, delivery date, and total amount were reviewed',
    previewHref: '/purchase-orders/po_demo_002',
    auditEvent: 'approval.approved or approval.rejected',
  },
  {
    id: 'appr_demo_003',
    target: 'attendance_record',
    title: 'Attendance approval for 2026-05-01',
    requester: 'Sato Hanako',
    status: 'pending',
    submittedAt: '2026-05-01 18:30',
    priority: 'normal',
    summary: 'Attendance record can be used for invoice line item generation after approval.',
    risk: 'Invoice conversion remains draft-only until attendance is approved.',
    confirmation: 'confirm: clock-in, clock-out, break, and customer project were reviewed',
    previewHref: '/attendance/att_demo_002',
    auditEvent: 'approval.approved or approval.rejected',
  },
  {
    id: 'appr_demo_004',
    target: 'sales_order',
    title: 'SO-2026-0002 sales order acceptance',
    requester: 'AI Assistant',
    amount: 420000,
    status: 'pending',
    submittedAt: '2026-05-01 11:10',
    priority: 'high',
    summary: 'Sales order is ready to become an invoice draft after preview approval.',
    risk: 'Conversion creates a draft only; final delivery still requires another approval.',
    confirmation: 'confirm: customer, accepted scope, delivery date, and invoice draft settings were reviewed',
    previewHref: '/sales-orders/so_demo_002',
    auditEvent: 'approval.approved or approval.rejected',
  },
  {
    id: 'appr_demo_005',
    target: 'document_generation',
    title: 'Invoice PDF preview generation',
    requester: 'AI Assistant',
    amount: 264000,
    status: 'pending',
    submittedAt: '2026-05-01 12:40',
    priority: 'normal',
    summary: 'Generated PDF preview is waiting for approval before it can be attached to delivery.',
    risk: 'Generated documents are not archived as final records until a human approves them.',
    confirmation: 'confirm: generated PDF preview and source data were reviewed',
    previewHref: '/invoices/inv_demo_003',
    auditEvent: 'document_generation.approved or document_generation.rejected',
  },
  {
    id: 'appr_demo_006',
    target: 'email_generation',
    title: 'Invoice delivery email preview',
    requester: 'AI Assistant',
    status: 'pending',
    submittedAt: '2026-05-01 13:15',
    priority: 'critical',
    summary: 'Email body is drafted but cannot be sent without explicit human approval.',
    risk: 'External email send is blocked; approval only records the decision and next allowed step.',
    confirmation: 'confirm: recipient, subject, body, and attachments were reviewed',
    previewHref: '/invoices/inv_demo_003',
    auditEvent: 'email_generation.approved or email_generation.rejected',
  },
  {
    id: 'appr_demo_007',
    target: 'accounting_export',
    title: 'Yayoi journal CSV export approval',
    requester: 'Accounting Owner',
    amount: 264000,
    status: 'pending',
    submittedAt: '2026-05-01 14:30',
    priority: 'critical',
    summary: 'Accounting export requires confirmed account, sub-account, tax category, and department mappings.',
    risk: 'CSV finalization and imported status updates are blocked until approval.',
    confirmation: 'confirm: 25/27-column validation and accounting mappings were reviewed',
    previewHref: '/dashboard#audit',
    auditEvent: 'accounting_export.approved or accounting_export.rejected',
  },
  {
    id: 'appr_demo_008',
    target: 'rpa_run',
    title: 'RPA dry-run promotion review',
    requester: 'Automation Scheduler',
    status: 'pending',
    submittedAt: '2026-05-01 15:05',
    priority: 'high',
    summary: 'Dry-run produced a planned action log and is waiting for approval before any real run.',
    risk: 'Final submit remains blocked unless confirmFinalSubmit: true is provided in a later phase.',
    confirmation: 'confirm: dry-run logs, selectors, and stop conditions were reviewed',
    previewHref: '/dashboard#approvals',
    auditEvent: 'automation_job.approved or automation_job.cancelled',
  },
];

export interface ApiKeyRecord {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  status: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export const apiKeys: ApiKeyRecord[] = [
  {
    id: 'ak_demo_001',
    name: 'Demo restricted key',
    keyPrefix: 'gw_test_demo',
    scopes: ['invoices:read', 'invoices:write'],
    status: 'active',
    lastUsedAt: null,
    createdAt: '2026-05-01 09:00',
  },
  {
    id: 'ak_demo_002',
    name: 'Read-only reporting key',
    keyPrefix: 'gw_test_read',
    scopes: ['invoices:read', 'audit_logs:read'],
    status: 'active',
    lastUsedAt: '2026-05-01 12:21',
    createdAt: '2026-04-25 10:30',
  },
];

export interface WebhookEndpointRecord {
  id: string;
  url: string;
  enabledEvents: string[];
  status: string;
  lastDeliveryStatus: string;
  createdAt: string;
}

export const webhookEndpoints: WebhookEndpointRecord[] = [
  {
    id: 'we_demo_001',
    url: 'https://example.com/webhooks/goodworld',
    enabledEvents: ['invoice.created', 'invoice.updated'],
    status: 'enabled',
    lastDeliveryStatus: 'pending',
    createdAt: '2026-05-01 09:10',
  },
  {
    id: 'we_demo_002',
    url: 'https://ops.example.com/accounting-events',
    enabledEvents: ['accounting_export.approved', 'approval.rejected'],
    status: 'enabled',
    lastDeliveryStatus: 'verified',
    createdAt: '2026-05-01 11:45',
  },
];

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  targetObject: string;
  targetId: string;
  requestId: string;
  idempotencyKey: string | null;
  createdAt: string;
}

export const auditLogs: AuditLogEntry[] = [
  {
    id: 'al_demo_004',
    actor: 'usr_owner',
    action: 'approval.approved',
    targetObject: 'invoice',
    targetId: 'inv_demo_003',
    requestId: 'req_approval_001',
    idempotencyKey: 'idem_approval_ok',
    createdAt: '2026-05-01 15:30',
  },
  {
    id: 'al_demo_003',
    actor: 'usr_owner',
    action: 'webhook_endpoint.test_sent',
    targetObject: 'webhook_endpoint',
    targetId: 'we_demo_001',
    requestId: 'req_webhook_001',
    idempotencyKey: 'idem_webhook_test',
    createdAt: '2026-05-01 14:10',
  },
  {
    id: 'al_demo_002',
    actor: 'usr_owner',
    action: 'api_key.created',
    targetObject: 'api_key',
    targetId: 'ak_demo_002',
    requestId: 'req_key_001',
    idempotencyKey: 'idem_key_create_001',
    createdAt: '2026-05-01 12:20',
  },
  {
    id: 'al_demo_001',
    actor: 'usr_owner',
    action: 'invoice.created',
    targetObject: 'invoice',
    targetId: 'inv_demo_001',
    requestId: 'req_demo',
    idempotencyKey: null,
    createdAt: '2026-05-01 09:00',
  },
];

export interface AutomationJobRecord {
  id: string;
  type: string;
  source: string;
  target: string;
  status: string;
  dryRun: boolean;
  requiresApproval: boolean;
  preview: string;
  createdAt: string;
}

export const automationJobs: AutomationJobRecord[] = [
  {
    id: 'autojob_demo_001',
    type: 'invoice_generation',
    source: 'SO-2026-0001',
    target: 'INV-2026-0003',
    status: 'requires_preview',
    dryRun: true,
    requiresApproval: true,
    preview: 'Invoice PDF and delivery email preview',
    createdAt: '2026-05-01 10:00',
  },
  {
    id: 'autojob_demo_002',
    type: 'yayoi_csv_generation',
    source: 'journal_entries May 2026',
    target: 'aexp_demo_001',
    status: 'requires_approval',
    dryRun: true,
    requiresApproval: true,
    preview: 'Yayoi 27-column CSV validation preview',
    createdAt: '2026-05-01 14:20',
  },
];

export interface RpaRunRecord {
  id: string;
  automationJobId: string;
  mode: 'dry_run' | 'assisted';
  status: string;
  steps: Array<{ index: number; action: string; status: string }>;
  createdAt: string;
}

export const rpaRuns: RpaRunRecord[] = [
  {
    id: 'rparun_demo_001',
    automationJobId: 'autojob_demo_001',
    mode: 'dry_run',
    status: 'planned',
    steps: [
      { index: 0, action: 'generate_invoice_pdf', status: 'planned' },
      { index: 1, action: 'generate_invoice_email', status: 'planned' },
      { index: 2, action: 'wait_for_approval', status: 'planned' },
    ],
    createdAt: '2026-05-01 10:05',
  },
];

export const recurringRules = [
  {
    id: 'rr_demo_001',
    name: 'Monthly invoice preview',
    resourceType: 'invoice',
    frequency: 'monthly',
    dayOfMonth: 10,
    nextRunAt: '2026-05-10 09:00',
    schedulerAction: 'create preview automation job',
    active: true,
  },
];

export const yayoiExports = [
  {
    id: 'aexp_demo_001',
    format: 'yayoi_journal_csv',
    columns: 27,
    period: '2026-05-01 - 2026-05-31',
    status: 'requires_approval',
    mappings: ['account', 'sub_account', 'tax_category', 'department'],
    lineCount: 1,
  },
];

export function formatJPY(amount: number): string {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatHours(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours}:${String(rest).padStart(2, '0')}`;
}

export function statusTone(status: string): StatusTone {
  if (['approved', 'accepted', 'paid', 'sent'].includes(status)) return 'green';
  if (['pending', 'pending_approval', 'draft_created', 'previewed'].includes(status)) return 'orange';
  if (['overdue', 'rejected', 'failed', 'void'].includes(status)) return 'red';
  if (['running', 'requires_preview'].includes(status)) return 'blue';
  if (['draft', 'not_invoiced', 'unpaid'].includes(status)) return 'gray';
  return 'purple';
}
