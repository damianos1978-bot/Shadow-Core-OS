# D-Core Shadow Admin OS — Artifact Info

**Name:** D-Core Shadow Admin OS  
**Version:** v0.9.4-SHADOW  
**Artifact ID:** artifacts/dcore-shadow-admin  
**Kind:** web (React + Vite)  
**Port:** 21402  
**Preview Path:** /  

## Modules (13 pages)
1. Command Center — live dashboard
2. Project Registry — 11 projects across 10 buckets
3. Sub-Admin Registry — 5 AI agents
4. Module Factory — 8 modules
5. Chat Knowledge Vault — 6 entries with reliability/completeness scoring
6. Transfer Block Index — DCTB-001..005 (SCAL versioning)
7. Risk & Conflict Auditor — 8 risks (3 open, 1 conflict, 4 missing)
8. Dev Backlog — 10 Sprint-1 items
9. Hub Manager — 5 hubs
10. Lessons Log — 5 lessons
11. Integration Manager — 0 active, 5 placeholder
12. Master Index — 40 entities cross-bucket
13. Automation Logs — 6 engines (5 RUNNING, 1 IDLE)

## DB Tables (12)
projects, tasks, sub_admins, modules, hubs, chat_entries,
transfer_blocks, risks, backlog_items, lessons, integrations, automation_logs

## API (16 route groups)
/api/healthz, /api/dashboard/*, /api/projects, /api/sub-admins,
/api/modules, /api/hubs, /api/tasks, /api/chat-vault, /api/transfer-blocks,
/api/risks, /api/backlog, /api/lessons, /api/integrations,
/api/automation-logs, /api/master-index, /api/buckets
