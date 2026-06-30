# Migration Data — D-Core Shadow Admin OS

Live data exported from D-Core Shadow Admin OS v0.9.4-SHADOW on 2026-06-30.

## Files

| File | Description | Import to Prod? |
|---|---|---|
| `transfer_blocks.json` | DCTB-001..005 — D-Core control blocks (SCAL v1.0) | YES — contains real operational knowledge |
| `chat_entries.json` | 6 chat knowledge vault entries | REVIEW — select valuable architecture entries |
| `lessons.json` | 5 operational lessons | YES — all valid |
| `backlog.json` | 10 Sprint-1 items | YES — use as starting roadmap |
| `projects.json` | 11 projects across 10 buckets | REVIEW — use as reference only |
| `risks.json` | 8 risks/conflicts/missing items | REVIEW — some are resolved prototype issues |

## Import Priority
1. `lessons.json` — import all 5
2. `transfer_blocks.json` — import all 5 DCTB blocks
3. `backlog.json` — import as Sprint-1 of new project
4. `chat_entries.json` — manual review, select architecture entries
5. `projects.json` — reference only, create fresh in new project
6. `risks.json` — reference only, create fresh risk assessment
