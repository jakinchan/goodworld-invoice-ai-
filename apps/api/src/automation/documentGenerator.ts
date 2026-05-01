export type DocumentType = "estimate" | "purchase_order" | "sales_order" | "invoice";

export interface GenerateDocumentInput {
  documentType: DocumentType;
  customerName: string;
  issueDate: string;
  dueDate?: string;
  lineItems: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }>;
  metadata?: Record<string, string>;
}

export function generateDocumentDraft(input: GenerateDocumentInput) {
  const subtotal = input.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = input.lineItems.reduce(
    (sum, item) => sum + Math.floor(item.quantity * item.unitPrice * item.taxRate),
    0
  );
  const total = subtotal + tax;

  return {
    object: "generated_document",
    document_type: input.documentType,
    status: "draft",
    customer_name: input.customerName,
    issue_date: input.issueDate,
    due_date: input.dueDate ?? null,
    line_items: input.lineItems,
    subtotal,
    tax,
    total,
    warnings: [],
    metadata: input.metadata ?? {},
  };
}
