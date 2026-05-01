-- GoodWorld Invoice AI PostgreSQL schema
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE tenants (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'tenant',
  name text NOT NULL,
  tax_registration_number text,
  default_currency text NOT NULL DEFAULT 'jpy',
  livemode boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE users (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'user',
  tenant_id text NOT NULL REFERENCES tenants(id),
  email text NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'viewer',
  status text NOT NULL DEFAULT 'active',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE(tenant_id, email)
);

CREATE TABLE customers (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'customer',
  tenant_id text NOT NULL REFERENCES tenants(id),
  name text NOT NULL,
  email text,
  phone text,
  address jsonb NOT NULL DEFAULT '{}',
  payment_terms text DEFAULT 'end_of_next_month',
  tax_registration_number text,
  customer_type text NOT NULL DEFAULT 'client',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE invoices (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'invoice',
  tenant_id text NOT NULL REFERENCES tenants(id),
  customer_id text NOT NULL REFERENCES customers(id),
  number text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  currency text NOT NULL DEFAULT 'jpy',
  subtotal_amount integer NOT NULL DEFAULT 0,
  tax_amount integer NOT NULL DEFAULT 0,
  total_amount integer NOT NULL DEFAULT 0,
  amount_paid integer NOT NULL DEFAULT 0,
  amount_due integer NOT NULL DEFAULT 0,
  issue_date date,
  due_date date,
  sent_at timestamptz,
  paid_at timestamptz,
  source_type text,
  source_id text,
  memo text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE(tenant_id, number)
);

CREATE TABLE invoice_items (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'invoice_item',
  tenant_id text NOT NULL REFERENCES tenants(id),
  invoice_id text NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric(12,2) NOT NULL DEFAULT 1,
  unit_amount integer NOT NULL,
  tax_rate numeric(5,2) NOT NULL DEFAULT 10.00,
  amount integer NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE purchase_orders (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'purchase_order',
  tenant_id text NOT NULL REFERENCES tenants(id),
  vendor_id text NOT NULL REFERENCES customers(id),
  number text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  order_date date,
  delivery_date date,
  total_amount integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'jpy',
  memo text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE(tenant_id, number)
);

CREATE TABLE sales_orders (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'sales_order',
  tenant_id text NOT NULL REFERENCES tenants(id),
  customer_id text NOT NULL REFERENCES customers(id),
  number text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  order_date date,
  delivery_date date,
  total_amount integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'jpy',
  memo text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE(tenant_id, number)
);

CREATE TABLE order_items (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'order_item',
  tenant_id text NOT NULL REFERENCES tenants(id),
  order_type text NOT NULL CHECK(order_type IN ('purchase_order','sales_order')),
  order_id text NOT NULL,
  description text NOT NULL,
  quantity numeric(12,2) NOT NULL DEFAULT 1,
  unit_amount integer NOT NULL,
  tax_rate numeric(5,2) NOT NULL DEFAULT 10.00,
  amount integer NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE attendance_records (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'attendance_record',
  tenant_id text NOT NULL REFERENCES tenants(id),
  worker_id text NOT NULL REFERENCES users(id),
  customer_id text REFERENCES customers(id),
  project_name text,
  work_date date NOT NULL,
  clock_in timestamptz,
  clock_out timestamptz,
  break_minutes integer NOT NULL DEFAULT 0,
  work_minutes integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft',
  memo text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE payments (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'payment',
  tenant_id text NOT NULL REFERENCES tenants(id),
  invoice_id text NOT NULL REFERENCES invoices(id),
  amount integer NOT NULL,
  currency text NOT NULL DEFAULT 'jpy',
  paid_on date NOT NULL,
  method text DEFAULT 'bank_transfer',
  reference text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE approvals (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'approval',
  tenant_id text NOT NULL REFERENCES tenants(id),
  target_object text NOT NULL,
  target_id text NOT NULL,
  requester_id text NOT NULL REFERENCES users(id),
  approver_id text REFERENCES users(id),
  status text NOT NULL DEFAULT 'pending',
  comment text,
  decided_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE documents (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'document',
  tenant_id text NOT NULL REFERENCES tenants(id),
  target_object text,
  target_id text,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  storage_key text NOT NULL,
  sha256 text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'audit_log',
  tenant_id text NOT NULL REFERENCES tenants(id),
  actor_id text,
  actor_type text NOT NULL DEFAULT 'user',
  action text NOT NULL,
  target_object text NOT NULL,
  target_id text NOT NULL,
  before_data jsonb,
  after_data jsonb,
  request_id text,
  idempotency_key text,
  ip_address inet,
  user_agent text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE api_keys (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'api_key',
  tenant_id text NOT NULL REFERENCES tenants(id),
  name text NOT NULL,
  key_hash text NOT NULL,
  key_prefix text NOT NULL,
  scopes text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'active',
  last_used_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

CREATE TABLE webhook_endpoints (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'webhook_endpoint',
  tenant_id text NOT NULL REFERENCES tenants(id),
  url text NOT NULL,
  secret_hash text NOT NULL,
  enabled_events text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'enabled',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE events (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'event',
  tenant_id text NOT NULL REFERENCES tenants(id),
  type text NOT NULL,
  data jsonb NOT NULL,
  request_id text,
  idempotency_key text,
  delivered boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE idempotency_keys (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  tenant_id text NOT NULL REFERENCES tenants(id),
  api_key_id text NOT NULL DEFAULT '',
  idempotency_key text NOT NULL,
  method text NOT NULL,
  path text NOT NULL,
  request_hash text NOT NULL,
  response_status integer,
  response_body jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, api_key_id, idempotency_key)
);

CREATE TABLE ai_threads (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'ai_thread',
  tenant_id text NOT NULL REFERENCES tenants(id),
  user_id text REFERENCES users(id),
  title text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ai_messages (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'ai_message',
  tenant_id text NOT NULL REFERENCES tenants(id),
  thread_id text NOT NULL REFERENCES ai_threads(id),
  role text NOT NULL,
  content text NOT NULL,
  tool_calls jsonb NOT NULL DEFAULT '[]',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_invoices_tenant_status ON invoices(tenant_id, status, created_at DESC);
CREATE INDEX idx_purchase_orders_tenant_status ON purchase_orders(tenant_id, status, created_at DESC);
CREATE INDEX idx_sales_orders_tenant_status ON sales_orders(tenant_id, status, created_at DESC);
CREATE INDEX idx_attendance_tenant_worker_date ON attendance_records(tenant_id, worker_id, work_date DESC);
CREATE INDEX idx_approvals_tenant_status ON approvals(tenant_id, status, created_at DESC);
CREATE INDEX idx_audit_logs_tenant_created ON audit_logs(tenant_id, created_at DESC);

-- Accounting / Yayoi integration
CREATE TABLE accounting_providers (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'accounting_provider',
  tenant_id text NOT NULL REFERENCES tenants(id),
  provider text NOT NULL DEFAULT 'yayoi',
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  default_export_format text NOT NULL DEFAULT 'yayoi_journal_csv_27',
  default_encoding text NOT NULL DEFAULT 'shift_jis',
  tax_accounting_method text NOT NULL DEFAULT 'tax_included',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, provider)
);

CREATE TABLE accounting_mappings (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'accounting_mapping',
  tenant_id text NOT NULL REFERENCES tenants(id),
  provider_id text NOT NULL REFERENCES accounting_providers(id),
  source_type text NOT NULL,
  source_key text,
  debit_account text NOT NULL,
  debit_sub_account text,
  debit_department text,
  debit_tax_category text NOT NULL,
  credit_account text NOT NULL,
  credit_sub_account text,
  credit_department text,
  credit_tax_category text NOT NULL,
  priority integer NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'active',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE journal_entries (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'journal_entry',
  tenant_id text NOT NULL REFERENCES tenants(id),
  source_object text NOT NULL,
  source_id text NOT NULL,
  provider text NOT NULL DEFAULT 'yayoi',
  status text NOT NULL DEFAULT 'draft',
  transaction_date date NOT NULL,
  description text,
  document_number text,
  total_amount integer NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE journal_entry_lines (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'journal_entry_line',
  tenant_id text NOT NULL REFERENCES tenants(id),
  journal_entry_id text NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  side text NOT NULL CHECK(side IN ('debit','credit')),
  account text NOT NULL,
  sub_account text,
  department text,
  tax_category text NOT NULL,
  amount integer NOT NULL,
  tax_amount integer DEFAULT 0,
  partner_name text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE accounting_exports (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'accounting_export',
  tenant_id text NOT NULL REFERENCES tenants(id),
  provider_id text NOT NULL REFERENCES accounting_providers(id),
  provider text NOT NULL DEFAULT 'yayoi',
  format text NOT NULL DEFAULT 'yayoi_journal_csv_27',
  encoding text NOT NULL DEFAULT 'shift_jis',
  status text NOT NULL DEFAULT 'requires_review',
  period_start date NOT NULL,
  period_end date NOT NULL,
  source_types text[] NOT NULL DEFAULT '{}',
  line_count integer NOT NULL DEFAULT 0,
  error_count integer NOT NULL DEFAULT 0,
  file_document_id text REFERENCES documents(id),
  downloaded_at timestamptz,
  downloaded_by text,
  imported_manually_at timestamptz,
  imported_manually_by text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  voided_at timestamptz
);

CREATE TABLE accounting_export_lines (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'accounting_export_line',
  tenant_id text NOT NULL REFERENCES tenants(id),
  accounting_export_id text NOT NULL REFERENCES accounting_exports(id) ON DELETE CASCADE,
  journal_entry_id text REFERENCES journal_entries(id),
  line_no integer NOT NULL,
  yayoi_columns jsonb NOT NULL,
  csv_line text NOT NULL,
  validation_status text NOT NULL DEFAULT 'valid',
  validation_errors jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(accounting_export_id, line_no)
);

CREATE INDEX idx_accounting_mappings_tenant_source ON accounting_mappings(tenant_id, source_type, source_key);
CREATE INDEX idx_journal_entries_tenant_source ON journal_entries(tenant_id, source_object, source_id);
CREATE INDEX idx_accounting_exports_tenant_period ON accounting_exports(tenant_id, period_start, period_end, created_at DESC);


-- =========================================================
-- RPA / Goal Loop / Recurring Creation Extension
-- =========================================================

CREATE TABLE automation_jobs (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'automation_job',
  tenant_id text NOT NULL REFERENCES tenants(id),
  type text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  source_type text NOT NULL,
  source_id text NOT NULL,
  target_type text,
  target_id text,
  dry_run boolean NOT NULL DEFAULT true,
  requires_approval boolean NOT NULL DEFAULT true,
  approved_by text,
  approved_at timestamptz,
  error_code text,
  error_message text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE document_generations (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'document_generation',
  tenant_id text NOT NULL REFERENCES tenants(id),
  automation_job_id text REFERENCES automation_jobs(id),
  document_type text NOT NULL,
  source_type text NOT NULL,
  source_id text NOT NULL,
  template_id text,
  language text NOT NULL DEFAULT 'ja',
  status text NOT NULL DEFAULT 'draft',
  preview_json jsonb NOT NULL DEFAULT '{}',
  pdf_file_id text,
  warnings jsonb NOT NULL DEFAULT '[]',
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE email_generations (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'email_generation',
  tenant_id text NOT NULL REFERENCES tenants(id),
  automation_job_id text REFERENCES automation_jobs(id),
  email_type text NOT NULL,
  source_type text NOT NULL,
  source_id text NOT NULL,
  to_email text,
  cc_email text,
  subject text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  sent_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE recurring_rules (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'recurring_rule',
  tenant_id text NOT NULL REFERENCES tenants(id),
  name text NOT NULL,
  resource_type text NOT NULL,
  source_template_id text,
  frequency text NOT NULL,
  day_of_month integer,
  day_of_week integer,
  cron_expression text,
  timezone text NOT NULL DEFAULT 'Asia/Tokyo',
  next_run_at timestamptz,
  last_run_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rpa_runs (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'rpa_run',
  tenant_id text NOT NULL REFERENCES tenants(id),
  automation_job_id text REFERENCES automation_jobs(id),
  adapter text NOT NULL,
  mode text NOT NULL DEFAULT 'dry_run',
  status text NOT NULL DEFAULT 'planned',
  steps jsonb NOT NULL DEFAULT '[]',
  logs jsonb NOT NULL DEFAULT '[]',
  error_message text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE goal_items (
  id text PRIMARY KEY,
  object text NOT NULL DEFAULT 'goal_item',
  title text NOT NULL,
  priority text NOT NULL,
  status text NOT NULL DEFAULT 'todo',
  acceptance jsonb NOT NULL DEFAULT '[]',
  related_files jsonb NOT NULL DEFAULT '[]',
  test_status text NOT NULL DEFAULT 'unknown',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
