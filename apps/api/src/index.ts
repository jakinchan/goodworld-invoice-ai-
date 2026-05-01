import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { Hono } from 'hono';
import type { Context } from 'hono';

type JsonStatus = 200 | 201 | 400 | 404 | 409;

type Metadata = Record<string, string | number | boolean | null>;

interface ApiResource extends Record<string, unknown> {
  id: string;
  object: string;
  created: number;
  updated: number;
  metadata: Metadata;
}

interface ApiList extends Record<string, unknown> {
  object: 'list';
  url: string;
  has_more: boolean;
  data: ApiResource[];
}

interface HandlerResult {
  status: JsonStatus;
  body: Record<string, unknown>;
}

interface IdempotencyRecord {
  method: string;
  path: string;
  requestHash: string;
  responseStatus: JsonStatus;
  responseBody: Record<string, unknown>;
}

interface ResourceConfig {
  collection: string;
  object: string;
  idPrefix: string;
  allowCreate?: boolean;
  seed: ApiResource[];
  buildCreate?: (body: Record<string, unknown>) => Record<string, unknown>;
}

type Store = Record<string, ApiResource[]>;

const DEFAULT_TENANT_ID = 'ten_demo';
const BASE_CREATED = 1_760_300_000;

function unixNow(): number {
  return Math.floor(Date.now() / 1000);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableJson(item)).join(',')}]`;
  }

  if (isRecord(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`)
      .join(',')}}`;
  }

  return JSON.stringify(value);
}

function hashRequest(value: unknown): string {
  return createHash('sha256').update(stableJson(value)).digest('hex');
}

export function signWebhookPayload(payload: string, secret: string, timestamp = unixNow()): string {
  const signature = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${signature}`;
}

export function verifyWebhookSignature(
  payload: string,
  header: string,
  secret: string,
  toleranceSeconds = 300,
  now = unixNow()
): boolean {
  const parts = new Map(
    header.split(',').map((part) => {
      const [key, value] = part.split('=');
      return [key, value] as const;
    })
  );
  const timestamp = Number(parts.get('t'));
  const signature = parts.get('v1');
  if (!Number.isFinite(timestamp) || !signature) return false;
  if (Math.abs(now - timestamp) > toleranceSeconds) return false;

  const expected = signWebhookPayload(payload, secret, timestamp).split('v1=')[1];
  const left = Buffer.from(signature, 'hex');
  const right = Buffer.from(expected, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

function getString(body: Record<string, unknown>, key: string, fallback = ''): string {
  const value = body[key];
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

function getNumber(body: Record<string, unknown>, key: string, fallback = 0): number {
  const value = body[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function getBoolean(body: Record<string, unknown>, key: string, fallback = false): boolean {
  const value = body[key];
  return typeof value === 'boolean' ? value : fallback;
}

function getStringArray(body: Record<string, unknown>, key: string, fallback: string[] = []): string[] {
  const value = body[key];
  if (!Array.isArray(value)) return fallback;
  return value.filter((item): item is string => typeof item === 'string');
}

function normalizeMetadata(value: unknown): Metadata {
  if (!isRecord(value)) return {};

  return Object.entries(value).reduce<Metadata>((metadata, [key, entry]) => {
    if (
      typeof entry === 'string' ||
      typeof entry === 'number' ||
      typeof entry === 'boolean' ||
      entry === null
    ) {
      metadata[key] = entry;
    }
    return metadata;
  }, {});
}

function resource(id: string, object: string, created: number, fields: Record<string, unknown>): ApiResource {
  return {
    id,
    object,
    created,
    updated: created,
    metadata: {},
    ...fields,
  };
}

function cloneResources(resources: ApiResource[]): ApiResource[] {
  return resources.map((item) => ({ ...item, metadata: { ...item.metadata } }));
}

function errorBody(
  status: JsonStatus,
  type: string,
  message: string,
  code?: string,
  param?: string
): HandlerResult {
  return {
    status,
    body: {
      error: {
        type,
        message,
        ...(code ? { code } : {}),
        ...(param ? { param } : {}),
      },
    },
  };
}

function jsonError(
  c: Context,
  status: JsonStatus,
  type: string,
  message: string,
  code?: string,
  param?: string
): Response {
  const result = errorBody(status, type, message, code, param);
  return c.json(result.body, result.status);
}

function parseLimit(value: string | undefined): number {
  if (value === undefined) return 10;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return 10;
  return Math.min(parsed, 100);
}

function compareResources(left: ApiResource, right: ApiResource): number {
  if (right.created !== left.created) return right.created - left.created;
  return left.id.localeCompare(right.id);
}

function tenantId(c: Context): string {
  return c.req.header('X-Tenant-Id') ?? DEFAULT_TENANT_ID;
}

function filterTenant(records: ApiResource[], tenant: string): ApiResource[] {
  return records.filter((record) => record.tenant_id === undefined || record.tenant_id === tenant);
}

function id(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 24)}`;
}

function createResource(config: ResourceConfig, body: Record<string, unknown>, tenant: string): ApiResource {
  const now = unixNow();
  return {
    id: getString(body, 'id', id(config.idPrefix)),
    object: config.object,
    created: now,
    updated: now,
    tenant_id: tenant,
    metadata: normalizeMetadata(body.metadata),
    ...(config.buildCreate ? config.buildCreate(body) : {}),
  };
}

function makeSeed(): ResourceConfig[] {
  return [
    {
      collection: 'invoices',
      object: 'invoice',
      idPrefix: 'inv',
      seed: [
        resource('inv_demo_003', 'invoice', BASE_CREATED + 300, {
          tenant_id: DEFAULT_TENANT_ID,
          customer_id: 'cus_sample',
          number: 'INV-2026-0003',
          status: 'pending_approval',
          currency: 'jpy',
          subtotal_amount: 240000,
          tax_amount: 24000,
          total_amount: 264000,
          amount_paid: 0,
          amount_due: 264000,
          issue_date: '2026-04-30',
          due_date: '2026-05-31',
        }),
        resource('inv_demo_002', 'invoice', BASE_CREATED + 200, {
          tenant_id: DEFAULT_TENANT_ID,
          customer_id: 'cus_sample',
          number: 'INV-2026-0002',
          status: 'overdue',
          currency: 'jpy',
          subtotal_amount: 180000,
          tax_amount: 18000,
          total_amount: 198000,
          amount_paid: 0,
          amount_due: 198000,
          issue_date: '2026-03-31',
          due_date: '2026-04-30',
        }),
        resource('inv_demo_001', 'invoice', BASE_CREATED + 100, {
          tenant_id: DEFAULT_TENANT_ID,
          customer_id: 'cus_sample',
          number: 'INV-2026-0001',
          status: 'sent',
          currency: 'jpy',
          subtotal_amount: 100000,
          tax_amount: 10000,
          total_amount: 110000,
          amount_paid: 0,
          amount_due: 110000,
          issue_date: '2026-02-28',
          due_date: '2026-03-31',
        }),
      ],
      buildCreate: (body) => {
        const subtotal = getNumber(body, 'subtotal_amount', getNumber(body, 'subtotal', 0));
        const tax = getNumber(body, 'tax_amount', Math.floor(subtotal * 0.1));
        const total = getNumber(body, 'total_amount', subtotal + tax);
        return {
          customer_id: getString(body, 'customer_id', 'cus_sample'),
          number: getString(body, 'number', `INV-DRAFT-${Date.now()}`),
          status: getString(body, 'status', 'draft'),
          currency: getString(body, 'currency', 'jpy'),
          subtotal_amount: subtotal,
          tax_amount: tax,
          total_amount: total,
          amount_paid: getNumber(body, 'amount_paid', 0),
          amount_due: getNumber(body, 'amount_due', total),
          issue_date: getString(body, 'issue_date', ''),
          due_date: getString(body, 'due_date', ''),
          source_type: getString(body, 'source_type', ''),
          source_id: getString(body, 'source_id', ''),
        };
      },
    },
    {
      collection: 'purchase_orders',
      object: 'purchase_order',
      idPrefix: 'po',
      seed: [
        resource('po_demo_001', 'purchase_order', BASE_CREATED + 90, {
          tenant_id: DEFAULT_TENANT_ID,
          vendor_id: 'cus_vendor',
          number: 'PO-2026-0001',
          status: 'approved',
          currency: 'jpy',
          total_amount: 88000,
          order_date: '2026-04-20',
          delivery_date: '2026-05-20',
        }),
      ],
      buildCreate: (body) => ({
        vendor_id: getString(body, 'vendor_id', 'cus_vendor'),
        number: getString(body, 'number', `PO-DRAFT-${Date.now()}`),
        status: getString(body, 'status', 'draft'),
        currency: getString(body, 'currency', 'jpy'),
        total_amount: getNumber(body, 'total_amount', 0),
        order_date: getString(body, 'order_date', ''),
        delivery_date: getString(body, 'delivery_date', ''),
      }),
    },
    {
      collection: 'sales_orders',
      object: 'sales_order',
      idPrefix: 'so',
      seed: [
        resource('so_demo_001', 'sales_order', BASE_CREATED + 80, {
          tenant_id: DEFAULT_TENANT_ID,
          customer_id: 'cus_sample',
          number: 'SO-2026-0001',
          status: 'accepted',
          currency: 'jpy',
          total_amount: 264000,
          order_date: '2026-04-18',
          delivery_date: '2026-05-18',
        }),
      ],
      buildCreate: (body) => ({
        customer_id: getString(body, 'customer_id', 'cus_sample'),
        number: getString(body, 'number', `SO-DRAFT-${Date.now()}`),
        status: getString(body, 'status', 'draft'),
        currency: getString(body, 'currency', 'jpy'),
        total_amount: getNumber(body, 'total_amount', 0),
        order_date: getString(body, 'order_date', ''),
        delivery_date: getString(body, 'delivery_date', ''),
      }),
    },
    {
      collection: 'attendance_records',
      object: 'attendance_record',
      idPrefix: 'att',
      seed: [
        resource('att_demo_001', 'attendance_record', BASE_CREATED + 70, {
          tenant_id: DEFAULT_TENANT_ID,
          worker_id: 'usr_worker',
          customer_id: 'cus_sample',
          project_name: 'GoodWorld保守',
          work_date: '2026-04-30',
          clock_in: '2026-04-30T00:00:00.000Z',
          clock_out: '2026-04-30T09:00:00.000Z',
          break_minutes: 60,
          work_minutes: 480,
          status: 'approved',
        }),
      ],
      buildCreate: (body) => ({
        worker_id: getString(body, 'worker_id', 'usr_worker'),
        customer_id: getString(body, 'customer_id', 'cus_sample'),
        project_name: getString(body, 'project_name', ''),
        work_date: getString(body, 'work_date', ''),
        clock_in: getString(body, 'clock_in', ''),
        clock_out: getString(body, 'clock_out', ''),
        break_minutes: getNumber(body, 'break_minutes', 0),
        work_minutes: getNumber(body, 'work_minutes', 0),
        status: getString(body, 'status', 'draft'),
      }),
    },
    {
      collection: 'approvals',
      object: 'approval',
      idPrefix: 'appr',
      seed: [
        resource('appr_demo_001', 'approval', BASE_CREATED + 60, {
          tenant_id: DEFAULT_TENANT_ID,
          target_object: 'invoice',
          target_id: 'inv_demo_003',
          requester_id: 'usr_owner',
          approver_id: 'usr_owner',
          status: 'pending',
          comment: '請求書送付前の承認待ち',
        }),
      ],
      buildCreate: (body) => ({
        target_object: getString(body, 'target_object', 'invoice'),
        target_id: getString(body, 'target_id', ''),
        requester_id: getString(body, 'requester_id', 'usr_owner'),
        approver_id: getString(body, 'approver_id', ''),
        status: getString(body, 'status', 'pending'),
        comment: getString(body, 'comment', ''),
      }),
    },
    {
      collection: 'api_keys',
      object: 'api_key',
      idPrefix: 'ak',
      seed: [
        resource('ak_demo_001', 'api_key', BASE_CREATED + 50, {
          tenant_id: DEFAULT_TENANT_ID,
          name: 'Demo restricted key',
          key_prefix: 'gw_test_demo',
          scopes: ['invoices:read', 'invoices:write'],
          status: 'active',
          last_used_at: null,
        }),
      ],
      buildCreate: (body) => ({
        name: getString(body, 'name', 'New API key'),
        key_prefix: `gw_test_${randomUUID().replace(/-/g, '').slice(0, 8)}`,
        secret_stored: true,
        scopes: getStringArray(body, 'scopes', []),
        status: 'active',
        last_used_at: null,
      }),
    },
    {
      collection: 'webhook_endpoints',
      object: 'webhook_endpoint',
      idPrefix: 'we',
      seed: [
        resource('we_demo_001', 'webhook_endpoint', BASE_CREATED + 40, {
          tenant_id: DEFAULT_TENANT_ID,
          url: 'https://example.com/webhooks/goodworld',
          enabled_events: ['invoice.created', 'invoice.updated'],
          status: 'enabled',
        }),
      ],
      buildCreate: (body) => ({
        url: getString(body, 'url', 'https://example.com/webhooks/goodworld'),
        secret_hash: hashRequest(getString(body, 'secret', randomUUID())),
        enabled_events: getStringArray(body, 'enabled_events', []),
        status: getString(body, 'status', 'enabled'),
      }),
    },
    {
      collection: 'audit_logs',
      object: 'audit_log',
      idPrefix: 'al',
      allowCreate: false,
      seed: [
        resource('al_demo_001', 'audit_log', BASE_CREATED + 30, {
          tenant_id: DEFAULT_TENANT_ID,
          actor_id: 'usr_owner',
          actor_type: 'user',
          action: 'invoice.created',
          target_object: 'invoice',
          target_id: 'inv_demo_001',
          before_data: null,
          after_data: { id: 'inv_demo_001' },
          request_id: 'req_demo',
          idempotency_key: null,
        }),
      ],
    },
    {
      collection: 'events',
      object: 'event',
      idPrefix: 'evt',
      allowCreate: false,
      seed: [
        resource('evt_demo_001', 'event', BASE_CREATED + 20, {
          tenant_id: DEFAULT_TENANT_ID,
          type: 'invoice.created',
          data: { object: { id: 'inv_demo_001', object: 'invoice' } },
          request_id: 'req_demo',
          idempotency_key: null,
          delivered: false,
        }),
      ],
    },
    {
      collection: 'automation_jobs',
      object: 'automation_job',
      idPrefix: 'autojob',
      seed: [
        resource('autojob_demo_001', 'automation_job', BASE_CREATED + 10, {
          tenant_id: DEFAULT_TENANT_ID,
          type: 'invoice_generation',
          status: 'requires_preview',
          source_type: 'sales_order',
          source_id: 'so_demo_001',
          target_type: 'invoice',
          target_id: null,
          dry_run: true,
          requires_approval: true,
          approved_by: null,
          approved_at: null,
        }),
      ],
      buildCreate: (body) => ({
        type: getString(body, 'type', 'invoice_generation'),
        status: getString(body, 'status', 'requires_preview'),
        source_type: getString(body, 'source_type', 'manual'),
        source_id: getString(body, 'source_id', ''),
        target_type: getString(body, 'target_type', ''),
        target_id: getString(body, 'target_id', ''),
        dry_run: getBoolean(body, 'dry_run', true),
        requires_approval: getBoolean(body, 'requires_approval', true),
        approved_by: null,
        approved_at: null,
      }),
    },
    {
      collection: 'accounting_exports',
      object: 'accounting_export',
      idPrefix: 'aexp',
      seed: [
        resource('aexp_demo_001', 'accounting_export', BASE_CREATED + 15, {
          tenant_id: DEFAULT_TENANT_ID,
          status: 'requires_approval',
          format: 'yayoi_journal_csv',
          columns: 27,
          period_start: '2026-05-01',
          period_end: '2026-05-31',
          line_count: 1,
          requires_approval: true,
          approved_by: null,
          approved_at: null,
        }),
      ],
      buildCreate: (body) => ({
        status: 'requires_approval',
        format: 'yayoi_journal_csv',
        columns: getNumber(body, 'columns', 27),
        period_start: getString(body, 'period_start', ''),
        period_end: getString(body, 'period_end', ''),
        line_count: getNumber(body, 'line_count', 0),
        requires_approval: true,
        approved_by: null,
        approved_at: null,
      }),
    },
    {
      collection: 'document_generations',
      object: 'document_generation',
      idPrefix: 'docgen',
      seed: [],
      buildCreate: (body) => ({
        automation_job_id: getString(body, 'automation_job_id', ''),
        document_type: getString(body, 'document_type', 'invoice'),
        source_type: getString(body, 'source_type', 'manual'),
        source_id: getString(body, 'source_id', ''),
        template_id: getString(body, 'template_id', ''),
        language: getString(body, 'language', 'ja'),
        status: 'draft',
        preview_json: isRecord(body.preview_json) ? body.preview_json : {},
        warnings: [],
      }),
    },
    {
      collection: 'email_generations',
      object: 'email_generation',
      idPrefix: 'emailgen',
      seed: [],
      buildCreate: (body) => ({
        automation_job_id: getString(body, 'automation_job_id', ''),
        email_type: getString(body, 'email_type', 'invoice_delivery'),
        source_type: getString(body, 'source_type', 'manual'),
        source_id: getString(body, 'source_id', ''),
        to_email: getString(body, 'to_email', ''),
        cc_email: getString(body, 'cc_email', ''),
        subject: getString(body, 'subject', 'ご確認ください'),
        body: getString(body, 'body', ''),
        status: 'draft',
        sent_at: null,
      }),
    },
    {
      collection: 'recurring_rules',
      object: 'recurring_rule',
      idPrefix: 'rr',
      seed: [],
      buildCreate: (body) => ({
        name: getString(body, 'name', 'Monthly invoice generation'),
        resource_type: getString(body, 'resource_type', 'invoice'),
        source_template_id: getString(body, 'source_template_id', ''),
        frequency: getString(body, 'frequency', 'monthly'),
        day_of_month: getNumber(body, 'day_of_month', 1),
        day_of_week: getNumber(body, 'day_of_week', 1),
        cron_expression: getString(body, 'cron_expression', ''),
        timezone: getString(body, 'timezone', 'Asia/Tokyo'),
        next_run_at: getString(body, 'next_run_at', ''),
        last_run_at: null,
        active: getBoolean(body, 'active', true),
      }),
    },
    {
      collection: 'rpa_runs',
      object: 'rpa_run',
      idPrefix: 'rparun',
      seed: [],
      buildCreate: (body) => ({
        automation_job_id: getString(body, 'automation_job_id', ''),
        adapter: getString(body, 'adapter', 'playwright'),
        mode: getString(body, 'mode', 'dry_run'),
        status: 'planned',
        steps: Array.isArray(body.steps) ? body.steps : [],
        logs: [],
        error_message: null,
        started_at: null,
        finished_at: null,
      }),
    },
  ];
}

function buildStores(configs: ResourceConfig[]): Store {
  return configs.reduce<Store>((stores, config) => {
    stores[config.collection] = cloneResources(config.seed);
    return stores;
  }, {});
}

export function createApiApp(): Hono {
  const configs = makeSeed();
  const configByCollection = new Map(configs.map((config) => [config.collection, config]));
  const stores = buildStores(configs);
  const idempotency = new Map<string, IdempotencyRecord>();
  const app = new Hono();

  function appendAudit(
    tenant: string,
    action: string,
    target: ApiResource,
    idempotencyKey: string | undefined,
    beforeData: Record<string, unknown> | null = null
  ): void {
    const now = unixNow();
    const auditLog = resource(id('al'), 'audit_log', now, {
      tenant_id: tenant,
      actor_id: 'usr_owner',
      actor_type: 'user',
      action,
      target_object: target.object,
      target_id: target.id,
      before_data: beforeData,
      after_data: target,
      request_id: id('req'),
      idempotency_key: idempotencyKey ?? null,
    });
    stores.audit_logs.unshift(auditLog);

    const event = resource(id('evt'), 'event', now, {
      tenant_id: tenant,
      type: action,
      data: { object: target },
      request_id: auditLog.request_id,
      idempotency_key: idempotencyKey ?? null,
      delivered: false,
    });
    stores.events.unshift(event);
  }

  async function parseBody(c: Context): Promise<{ ok: true; body: Record<string, unknown> } | HandlerResult> {
    const raw = await c.req.text();
    if (raw.trim().length === 0) return { ok: true, body: {} };

    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!isRecord(parsed)) {
        return errorBody(400, 'invalid_request_error', 'JSON request body must be an object.', 'invalid_json');
      }
      return { ok: true, body: parsed };
    } catch {
      return errorBody(400, 'invalid_request_error', 'Request body must be valid JSON.', 'invalid_json');
    }
  }

  async function withIdempotency(
    c: Context,
    handler: (body: Record<string, unknown>, idempotencyKey: string | undefined) => HandlerResult
  ): Promise<Response> {
    const parsed = await parseBody(c);
    if (!('ok' in parsed)) {
      return c.json(parsed.body, parsed.status);
    }

    const key = c.req.header('Idempotency-Key') ?? undefined;
    const path = new URL(c.req.url).pathname;
    const method = c.req.method.toUpperCase();
    const requestHash = hashRequest({ method, path, body: parsed.body });

    if (key) {
      const storageKey = `${tenantId(c)}:${key}`;
      const existing = idempotency.get(storageKey);

      if (existing) {
        if (
          existing.method !== method ||
          existing.path !== path ||
          existing.requestHash !== requestHash
        ) {
          const conflict = errorBody(
            409,
            'idempotency_error',
            'Keys for idempotent requests can only be reused with the same method, path, and parameters.',
            'idempotency_key_reuse'
          );
          return c.json(conflict.body, conflict.status);
        }
        return c.json(existing.responseBody, existing.responseStatus);
      }
    }

    const result = handler(parsed.body, key);

    if (key && result.status < 400) {
      idempotency.set(`${tenantId(c)}:${key}`, {
        method,
        path,
        requestHash,
        responseStatus: result.status,
        responseBody: result.body,
      });
    }

    return c.json(result.body, result.status);
  }

  function listResources(c: Context, collection: string): Response {
    const records = stores[collection];
    if (!records) {
      return jsonError(c, 404, 'invalid_request_error', `Unknown resource collection: ${collection}.`);
    }

    const limit = parseLimit(c.req.query('limit'));
    const startingAfter = c.req.query('starting_after');
    const endingBefore = c.req.query('ending_before');
    const status = c.req.query('status');
    const action = c.req.query('action');
    const targetObject = c.req.query('target_object');
    const actorId = c.req.query('actor_id');
    const path = new URL(c.req.url).pathname;

    let ordered = filterTenant(records, tenantId(c)).sort(compareResources);
    if (status) ordered = ordered.filter((record) => record.status === status);
    if (action) ordered = ordered.filter((record) => record.action === action);
    if (targetObject) ordered = ordered.filter((record) => record.target_object === targetObject);
    if (actorId) ordered = ordered.filter((record) => record.actor_id === actorId);

    if (endingBefore) {
      const index = ordered.findIndex((record) => record.id === endingBefore);
      if (index >= 0) ordered = ordered.slice(0, index);
    }

    let start = 0;
    if (startingAfter) {
      const index = ordered.findIndex((record) => record.id === startingAfter);
      if (index >= 0) start = index + 1;
    }

    const data = ordered.slice(start, start + limit);
    const response: ApiList = {
      object: 'list',
      url: path,
      has_more: start + limit < ordered.length,
      data,
    };
    return c.json(response, 200);
  }

  function retrieveResource(c: Context, collection: string): Response {
    const records = stores[collection];
    const recordId = c.req.param('id');
    const record = filterTenant(records ?? [], tenantId(c)).find((item) => item.id === recordId);

    if (!record) {
      return jsonError(c, 404, 'invalid_request_error', `No such ${collection}: ${recordId}.`, 'resource_missing');
    }

    return c.json(record, 200);
  }

  function createResourceHandler(
    collection: string,
    body: Record<string, unknown>,
    key: string | undefined,
    tenant: string
  ): HandlerResult {
    const config = configByCollection.get(collection);
    if (!config || config.allowCreate === false) {
      return errorBody(404, 'invalid_request_error', `Create is not available for ${collection}.`, 'resource_missing');
    }

    const created = createResource(config, body, tenant);
    stores[collection].unshift(created);
    appendAudit(tenant, `${config.object}.created`, created, key);

    return { status: 201, body: created };
  }

  function findAutomationJob(tenant: string, jobId: string): ApiResource | undefined {
    return filterTenant(stores.automation_jobs, tenant).find((job) => job.id === jobId);
  }

  function findStoredResource(tenant: string, collection: string, resourceId: string): ApiResource | undefined {
    return filterTenant(stores[collection] ?? [], tenant).find((item) => item.id === resourceId);
  }

  function updateAutomationJob(
    c: Context,
    body: Record<string, unknown>,
    key: string | undefined,
    status: string
  ): HandlerResult {
    const tenant = tenantId(c);
    const jobId = c.req.param('id') ?? '';
    const job = findAutomationJob(tenant, jobId);
    if (!job) {
      return errorBody(404, 'invalid_request_error', `No such automation_job: ${jobId}.`, 'resource_missing');
    }

    if ((status === 'approved' || status === 'cancelled') && body.confirm !== true) {
      return errorBody(
        409,
        'invalid_request_error',
        'This important operation requires confirm: true.',
        'confirmation_required',
        'confirm'
      );
    }

    if (status === 'running' && job.requires_approval === true && job.status !== 'approved') {
      return errorBody(
        409,
        'invalid_request_error',
        'Automation jobs that require approval must be approved before run.',
        'approval_required'
      );
    }

    if (status === 'running' && job.dry_run !== true && body.confirmFinalSubmit !== true) {
      return errorBody(
        409,
        'invalid_request_error',
        'Final submit requires confirmFinalSubmit: true.',
        'final_submit_confirmation_required',
        'confirmFinalSubmit'
      );
    }

    const beforeData = { ...job };
    job.status = status;
    job.updated = unixNow();

    if (status === 'approved') {
      job.approved_by = getString(body, 'approved_by', 'usr_owner');
      job.approved_at = new Date().toISOString();
    }

    appendAudit(tenant, `automation_job.${status}`, job, key, beforeData);

    if (status === 'running' && job.dry_run === true) {
      const run = createResource(
        configByCollection.get('rpa_runs') as ResourceConfig,
        {
          automation_job_id: job.id,
          adapter: 'playwright',
          mode: 'dry_run',
          steps: [
            { index: 0, action: 'generate_preview', status: 'planned' },
            { index: 1, action: 'wait_for_approval', status: 'planned' },
          ],
        },
        tenant
      );
      stores.rpa_runs.unshift(run);
    }

    return { status: 200, body: job };
  }

  app.get('/v1/health', (c) => c.json({ object: 'health', status: 'ok' }, 200));

  for (const config of configs) {
    app.get(`/v1/${config.collection}`, (c) => listResources(c, config.collection));
    app.get(`/v1/${config.collection}/:id`, (c) => retrieveResource(c, config.collection));

    if (config.allowCreate !== false) {
      app.post(`/v1/${config.collection}`, (c) =>
        withIdempotency(c, (body, key) => createResourceHandler(config.collection, body, key, tenantId(c)))
      );
    }
  }

  app.post('/v1/automation_jobs/:id/preview', (c) =>
    withIdempotency(c, (body, key) => updateAutomationJob(c, body, key, 'previewed'))
  );
  app.post('/v1/automation_jobs/:id/approve', (c) =>
    withIdempotency(c, (body, key) => updateAutomationJob(c, body, key, 'approved'))
  );
  app.post('/v1/automation_jobs/:id/run', (c) =>
    withIdempotency(c, (body, key) => updateAutomationJob(c, body, key, 'running'))
  );
  app.post('/v1/automation_jobs/:id/cancel', (c) =>
    withIdempotency(c, (body, key) => updateAutomationJob(c, body, key, 'cancelled'))
  );

  app.post('/v1/approvals/:id/approve', (c) =>
    withIdempotency(c, (body, key) => {
      const tenant = tenantId(c);
      const approvalId = c.req.param('id') ?? '';
      const approval = findStoredResource(tenant, 'approvals', approvalId);
      if (!approval) {
        return errorBody(404, 'invalid_request_error', `No such approval: ${approvalId}.`, 'resource_missing');
      }
      if (body.confirm !== true) {
        return errorBody(409, 'invalid_request_error', 'Approval requires confirm: true.', 'confirmation_required', 'confirm');
      }
      const beforeData = { ...approval };
      approval.status = 'approved';
      approval.decided_at = new Date().toISOString();
      approval.updated = unixNow();
      appendAudit(tenant, 'approval.approved', approval, key, beforeData);
      return { status: 200, body: approval };
    })
  );

  app.post('/v1/approvals/:id/reject', (c) =>
    withIdempotency(c, (body, key) => {
      const tenant = tenantId(c);
      const approvalId = c.req.param('id') ?? '';
      const approval = findStoredResource(tenant, 'approvals', approvalId);
      if (!approval) {
        return errorBody(404, 'invalid_request_error', `No such approval: ${approvalId}.`, 'resource_missing');
      }
      if (body.confirm !== true) {
        return errorBody(409, 'invalid_request_error', 'Reject requires confirm: true.', 'confirmation_required', 'confirm');
      }
      const beforeData = { ...approval };
      approval.status = 'rejected';
      approval.comment = getString(body, 'comment', '差戻し');
      approval.decided_at = new Date().toISOString();
      approval.updated = unixNow();
      appendAudit(tenant, 'approval.rejected', approval, key, beforeData);
      return { status: 200, body: approval };
    })
  );

  app.post('/v1/api_keys/:id/revoke', (c) =>
    withIdempotency(c, (body, key) => {
      const tenant = tenantId(c);
      const apiKeyId = c.req.param('id') ?? '';
      const apiKey = findStoredResource(tenant, 'api_keys', apiKeyId);
      if (!apiKey) {
        return errorBody(404, 'invalid_request_error', `No such api_key: ${apiKeyId}.`, 'resource_missing');
      }
      if (body.confirm !== true) {
        return errorBody(409, 'invalid_request_error', 'API key revocation requires confirm: true.', 'confirmation_required', 'confirm');
      }
      const beforeData = { ...apiKey };
      apiKey.status = 'revoked';
      apiKey.revoked_at = new Date().toISOString();
      apiKey.updated = unixNow();
      appendAudit(tenant, 'api_key.revoked', apiKey, key, beforeData);
      return { status: 200, body: apiKey };
    })
  );

  app.post('/v1/webhook_endpoints/:id', (c) =>
    withIdempotency(c, (body, key) => {
      const tenant = tenantId(c);
      const endpointId = c.req.param('id') ?? '';
      const endpoint = findStoredResource(tenant, 'webhook_endpoints', endpointId);
      if (!endpoint) {
        return errorBody(404, 'invalid_request_error', `No such webhook_endpoint: ${endpointId}.`, 'resource_missing');
      }
      const beforeData = { ...endpoint };
      endpoint.url = getString(body, 'url', String(endpoint.url));
      endpoint.enabled_events = getStringArray(body, 'enabled_events', endpoint.enabled_events as string[]);
      endpoint.status = getString(body, 'status', String(endpoint.status));
      endpoint.updated = unixNow();
      appendAudit(tenant, 'webhook_endpoint.updated', endpoint, key, beforeData);
      return { status: 200, body: endpoint };
    })
  );

  app.delete('/v1/webhook_endpoints/:id', (c) => {
    const tenant = tenantId(c);
    const endpointId = c.req.param('id') ?? '';
    const endpoint = findStoredResource(tenant, 'webhook_endpoints', endpointId);
    if (!endpoint) {
      return jsonError(c, 404, 'invalid_request_error', `No such webhook_endpoint: ${endpointId}.`, 'resource_missing');
    }
    const beforeData = { ...endpoint };
    endpoint.status = 'deleted';
    endpoint.deleted = true;
    endpoint.updated = unixNow();
    appendAudit(tenant, 'webhook_endpoint.deleted', endpoint, undefined, beforeData);
    return c.json(endpoint, 200);
  });

  app.post('/v1/webhook_endpoints/:id/test', (c) =>
    withIdempotency(c, (body, key) => {
      const tenant = tenantId(c);
      const endpointId = c.req.param('id') ?? '';
      const endpoint = findStoredResource(tenant, 'webhook_endpoints', endpointId);
      if (!endpoint) {
        return errorBody(404, 'invalid_request_error', `No such webhook_endpoint: ${endpointId}.`, 'resource_missing');
      }
      const payload = JSON.stringify({
        id: id('evt'),
        object: 'event',
        type: getString(body, 'type', 'invoice.created'),
        data: { object: { id: 'inv_demo_001', object: 'invoice' } },
      });
      const signature = signWebhookPayload(payload, getString(body, 'secret', 'whsec_demo'));
      appendAudit(tenant, 'webhook_endpoint.test_sent', endpoint, key);
      return {
        status: 200,
        body: {
          object: 'webhook_test',
          endpoint_id: endpoint.id,
          payload,
          signature_header: signature,
          signature_verified: verifyWebhookSignature(payload, signature, getString(body, 'secret', 'whsec_demo')),
        },
      };
    })
  );

  return app;
}

const app = createApiApp();

export default app;
