# Project Inventory

Inventory date: 2026-05-01

## Root

```text
d:\dev\goodworld-invoice-ai
├── .env.example
├── AGENTS.md
├── README.md
├── package.json
├── apps/
├── db/
├── docs/
├── goals/
├── infra/
├── mail/
├── packages/
├── prompts/
├── rpa/
├── samples/
├── scripts/
├── skills/
└── tests/
```

## Read Files

The root and goal pass read these files as the basis for the updated checklist:

- `AGENTS.md`
- `README.md`
- `package.json`
- `goals/requirements-checklist.yaml`
- `goals/progress-log.md`
- `docs/01-requirements.md`
- `docs/02-screens.md`
- `docs/08-openapi-outline.yaml`
- `docs/13-goal-loop-agent.md`
- `docs/14-rpa-requirements.md`
- `docs/16-rpa-screens-and-flow.md`
- `docs/17-screen-image-reference.md`
- `docs/assets/annotations/screen-manifest.json`
- `db/schema.sql`
- `db/seed.sql`
- `apps/api/package.json`
- `apps/api/src/index.ts`
- `apps/api/src/accounting/yayoiCsvExporter.ts`
- `apps/api/src/automation/documentGenerator.ts`
- `apps/api/src/automation/emailGenerator.ts`
- `apps/api/src/automation/recurringRule.ts`
- `apps/api/src/automation/types.ts`
- `apps/web/package.json`
- `apps/web/src/app/page.tsx`
- `rpa/playwright-sample.ts`
- `scripts/goal-status.js`
- `scripts/rpa-dry-run.js`
- `tests/visual/screen-reference.spec.ts`

## Current State Summary

- Product and implementation rules are documented in `AGENTS.md`.
- Requirements, screen specs, RPA flow, and screen image references are documented under `docs/`.
- Initial PostgreSQL schema and seed data exist under `db/`.
- API app is a Hono stub with partial `/v1` routes.
- Web app is a placeholder Next.js page, not the required SaaS shell yet.
- Automation, email, recurring, Yayoi CSV, and Playwright RPA helpers exist as early implementation seeds.
- Visual screenshot tests are prepared, but the target routes/screens are not implemented yet.
- The updated goal checklist now separates completed setup work from incomplete product requirements.

## Immediate Next Goal

Start with `DB-002`, then proceed to `CORE-001` and `CORE-002`.
This keeps the data model and API conventions stable before UI and RPA screens are built.
