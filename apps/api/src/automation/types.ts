export type AutomationJobStatus =
  | "draft"
  | "requires_preview"
  | "previewed"
  | "requires_approval"
  | "approved"
  | "running"
  | "succeeded"
  | "failed"
  | "cancelled";

export type AutomationJobType =
  | "estimate_generation"
  | "purchase_order_generation"
  | "sales_order_generation"
  | "invoice_generation"
  | "email_generation"
  | "yayoi_csv_generation"
  | "rpa_external_entry";

export interface AutomationJob {
  id: string;
  object: "automation_job";
  tenant_id: string;
  type: AutomationJobType;
  status: AutomationJobStatus;
  source_type: string;
  source_id: string;
  target_type?: string;
  target_id?: string;
  dry_run: boolean;
  requires_approval: boolean;
  approved_by?: string;
  approved_at?: string;
  created: number;
  metadata: Record<string, string>;
}

export interface GeneratedEmail {
  id: string;
  object: "generated_email";
  type: "invoice_delivery" | "estimate_delivery" | "order_confirmation" | "payment_reminder";
  subject: string;
  body: string;
  status: "draft" | "previewed" | "approved" | "sent";
  source_type: string;
  source_id: string;
  created: number;
}
