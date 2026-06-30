# Migration Package — D-Core Shadow Admin OS → Content Automation Hub

**Source:** D-Core Shadow Admin OS v0.9.4-SHADOW  
**Target:** Content Automation Hub  
**Packed:** 2026-06-30  

## How to Use This Package

### Step 1 — Copy DB Schema
```bash
cp db-schema/*.ts <new-project>/lib/db/src/schema/
```
All 12 schemas use Drizzle ORM + drizzle-zod. Run `pnpm --filter @workspace/db run push` after copying.

### Step 2 — Register OpenAPI Spec
```bash
cp api-spec/openapi.yaml <new-project>/lib/api-spec/openapi.yaml
pnpm --filter @workspace/api-spec run codegen
```
This regenerates all React Query hooks and Zod schemas automatically.

### Step 3 — Copy UI Theme
```bash
cp ui-theme/index.css <new-project>/artifacts/<name>/src/index.css
cp -r ui-theme/ui <new-project>/artifacts/<name>/src/components/
cp ui-theme/sidebar.tsx <new-project>/artifacts/<name>/src/components/layout/
cp ui-theme/app-layout.tsx <new-project>/artifacts/<name>/src/components/layout/
```

### Step 4 — Copy Route Handlers
```bash
cp route-handlers/*.ts <new-project>/artifacts/api-server/src/routes/
```
**Required before use:** Add Zod input validation to every POST/PATCH handler.

### Step 5 — Copy Pages
```bash
cp pages/*.tsx <new-project>/artifacts/<name>/src/pages/
```
**Required before use:** Replace raw `fetch("/api/...")` calls with generated hooks from `@workspace/api-client-react`.

## Contents
- `db-schema/` — 12 Drizzle ORM schemas
- `api-spec/` — OpenAPI 3.1 contract
- `ui-theme/` — CSS variables, shadcn/ui, layout components  
- `route-handlers/` — Express route handlers
- `pages/` — React page components
