# D-Core Shadow Admin OS — Extraction Report

**Date:** 2026-06-30  
**Source Project:** D-Core Shadow Admin OS v0.9.4-SHADOW  
**Destination:** Content Automation Hub  

---

## Extraction Summary

### Data Exported (migration/)

| File | Contents | Records |
|---|---|---|
| `transfer_blocks.json` | DCTB-001..005 SCAL control blocks | 5 |
| `chat_entries.json` | Chat Knowledge Vault entries | 6 |
| `lessons.json` | Operational lessons from chats | 5 |
| `backlog.json` | Sprint-1 backlog items | 10 |
| `projects.json` | Projects across 10 buckets | 11 |
| `risks.json` | Risks / conflicts / missing info | 8 |

### Technical Assets Exported (migration-package/)

| Asset | Path | Status |
|---|---|---|
| DB Schema — projects | `db-schema/projects.ts` | EXTRACTED |
| DB Schema — chat_entries | `db-schema/chat-vault.ts` | EXTRACTED |
| DB Schema — transfer_blocks | `db-schema/transfer-blocks.ts` | EXTRACTED |
| DB Schema — risks | `db-schema/risks.ts` | EXTRACTED |
| DB Schema — tasks | `db-schema/tasks.ts` | EXTRACTED |
| DB Schema — backlog | `db-schema/backlog.ts` | EXTRACTED |
| DB Schema — lessons | `db-schema/lessons.ts` | EXTRACTED |
| DB Schema — modules | `db-schema/modules.ts` | EXTRACTED |
| DB Schema — hubs | `db-schema/hubs.ts` | EXTRACTED |
| DB Schema — sub_admins | `db-schema/sub-admins.ts` | EXTRACTED |
| DB Schema — integrations | `db-schema/integrations.ts` | EXTRACTED |
| DB Schema — automation_logs | `db-schema/automation-logs.ts` | EXTRACTED |
| OpenAPI 3.1 spec | `api-spec/openapi.yaml` | EXTRACTED |
| Dark theme CSS | `ui-theme/index.css` | EXTRACTED |
| shadcn/ui components | `ui-theme/ui/` | EXTRACTED |
| Sidebar component | `ui-theme/sidebar.tsx` | EXTRACTED |
| App layout | `ui-theme/app-layout.tsx` | EXTRACTED |
| Dashboard route | `route-handlers/dashboard.ts` | EXTRACTED |
| Chat vault route | `route-handlers/chat-vault.ts` | EXTRACTED |
| Transfer blocks route | `route-handlers/transfer-blocks.ts` | EXTRACTED |
| Risks route | `route-handlers/risks.ts` | EXTRACTED |
| Projects route | `route-handlers/projects.ts` | EXTRACTED |
| Automation logs route | `route-handlers/automation-logs.ts` | EXTRACTED |
| Backlog route | `route-handlers/backlog.ts` | EXTRACTED |
| Lessons route | `route-handlers/lessons.ts` | EXTRACTED |
| Command Center page | `pages/command-center.tsx` | EXTRACTED |
| Chat Vault page | `pages/chat-knowledge-vault.tsx` | EXTRACTED |
| Transfer Blocks page | `pages/transfer-block-index.tsx` | EXTRACTED |
| Risk Auditor page | `pages/risk-conflict-auditor.tsx` | EXTRACTED |
| Dev Backlog page | `pages/development-backlog.tsx` | EXTRACTED |
| Lessons Log page | `pages/lessons-log.tsx` | EXTRACTED |
| Automation Logs page | `pages/automation-logs.tsx` | EXTRACTED |
| Master Index page | `pages/master-index.tsx` | EXTRACTED |

---

## Known Refactor Requirements Before Production Use

| Item | Issue | Fix Required |
|---|---|---|
| All POST/PATCH routes | No Zod input validation | Add `schema.safeParse(req.body)` |
| chat-vault route | In-memory JS filtering | Replace with SQL WHERE clause |
| master-index route | In-memory JS filtering | Replace with SQL WHERE clause |
| All list endpoints | No pagination | Add `limit`/`offset` query params |
| automation-status | 100% hardcoded mock data | Rewrite to read from automation_logs table |
| All pages except command-center | Raw `fetch("/api/...")` calls | Replace with generated React Query hooks |
| next-actions endpoint | 2 hardcoded fallback actions | Remove hardcoded entries |

## Do NOT Migrate

| Item | Reason |
|---|---|
| `automation-status` endpoint logic | Entirely hardcoded — not real |
| Integration Manager UI | No backend — all placeholders |
| DB seed data | Demo records only |
| Sub-Admin AI agent concept | Requires architectural decision |

---

## Stack Reference

```
Frontend:  React 18 + Vite 7 + Tailwind 4 + shadcn/ui + TanStack Query + Wouter
Backend:   Express 5 + Node.js 24 + TypeScript 5.9
Database:  PostgreSQL + Drizzle ORM + drizzle-zod
Contracts: OpenAPI 3.1 + Orval codegen
Monorepo:  pnpm workspaces
```

---

## Archive Decision

**ARCHIVE + SELECTIVE INTEGRATE**

This project is NOT a duplicate of Content Automation Hub. It is an operational management OS for D-Core. The technical infrastructure (DB schema, API pattern, UI theme) is fully reusable. The business logic (project registry, risk auditor, sub-admin management) should remain archived and can be reactivated as a standalone operational panel if required.
