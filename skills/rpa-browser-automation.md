# Skill: RPA Browser Automation

## Purpose

Use browser automation for external systems only after preview and approval.

## Implementation Recommendation

- Primary: Playwright TypeScript
- Alternative: Power Automate Desktop integration
- Initial mode: dry-run only

## Safety Rules

- Do not store raw passwords.
- Use environment variables or secret manager.
- Start with headful debug mode in development.
- Save screenshots only when allowed.
- If selector changes, stop instead of guessing.
- External final submit buttons must require `confirmFinalSubmit: true`.

## Adapter Interface

```ts
export interface RpaAdapter {
  name: string;
  dryRun(input: RpaRunInput): Promise<RpaRunResult>;
  run(input: RpaRunInput): Promise<RpaRunResult>;
}
```

## Step Model

```json
{
  "type": "fill",
  "selector": "#invoice_no",
  "value": "INV-2026-0001",
  "sensitive": false
}
```

## Run Modes

- dry_run: log intended steps only
- assisted: browser opens, user confirms final step
- unattended: future enterprise mode only
