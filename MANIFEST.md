# D-Core Shadow Admin OS — Migration Manifest

**Project:** D-Core Shadow Admin OS  
**Version:** v0.9.4-SHADOW  
**Status:** EXTRACTED_AND_ARCHIVED  
**Date:** 2026-06-30  

---

## Archive Contents

### migration/
Live data exported from the running application:
- `transfer_blocks.json` — DCTB-001..005 control blocks (SCAL versioning)
- `chat_entries.json` — 6 Chat Knowledge Vault entries with reliability/completeness scores
- `lessons.json` — 5 operational lessons extracted from chats
- `backlog.json` — 10 Sprint-1 backlog items
- `projects.json` — 11 projects across 10 D-Core buckets
- `risks.json` — 8 risk/conflict/missing items

### migration-package/
Reusable technical assets for Content Automation Hub:
- `db-schema/` — 12 Drizzle ORM table schemas (production-ready)
- `api-spec/openapi.yaml` — Full 2063-line OpenAPI 3.1 contract
- `ui-theme/` — Dark cyber theme CSS + shadcn/ui components + layout
- `route-handlers/` — Express route handlers (require Zod validation before prod use)
- `pages/` — React page components (require hook migration before prod use)

### dcore-os/
D-Core Shadow Admin OS artifact metadata and module reference.

### d-core-construction-website/
Extracted data for the DCORE_CONSTRUCTION bucket.

---

## Migration Decision Summary

| Layer | Decision |
|---|---|
| DB Schema (lib/db) | MIGRATE IN FULL to Content Automation Hub |
| OpenAPI spec | MIGRATE IN FULL — extend, do not rewrite |
| Dark theme CSS + shadcn/ui | MIGRATE IN FULL |
| Sidebar + App Layout | MIGRATE — update NAV_ITEMS only |
| Route handlers | MIGRATE AFTER adding Zod validation + SQL filtering |
| Page components | MIGRATE AFTER replacing raw fetch() with generated hooks |
| automation-status endpoint | DO NOT MIGRATE — 100% hardcoded mock data |
| Integration Manager UI | DO NOT MIGRATE — rebuild with real Replit Integrations |
| DB seed data | DO NOT AUTO-IMPORT — review JSON exports manually |
| Transfer Blocks content | IMPORT TO PROD — contains real D-Core operational knowledge |
| Chat Entries content | REVIEW AND IMPORT — architecture decisions documented |
| Lessons content | IMPORT TO PROD — all 5 lessons are valid |

---

## D-Core Buckets (10)
1. SHADOW_ADMIN_CORE
2. FILE_MANAGER_CHAT_VAULT
3. DCORE_CONSTRUCTION
4. ESTIMATOR_QUOTES_PDF
5. WEBSITE_SEO_MARKETING
6. TRADING_FINANCE
7. ECOMMERCE_PRODUCT_SYSTEMS
8. FISHING_APP
9. PERSONAL_ADMIN_BUSINESS
10. DUPERELE
