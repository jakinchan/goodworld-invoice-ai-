console.log(JSON.stringify({
  object: "rpa_run",
  mode: "dry_run",
  status: "succeeded",
  steps: [
    { index: 0, action: "generate_invoice_pdf", status: "planned" },
    { index: 1, action: "generate_invoice_email", status: "planned" },
    { index: 2, action: "wait_for_approval", status: "planned" }
  ]
}, null, 2));
