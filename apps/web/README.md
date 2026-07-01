# Web App

This folder contains the active ClinSpace application.

It is a Next.js App Router app that serves:

- the main product UI
- JSON API routes for the same product surfaces
- server actions for mutable workspace and feasibility flows
- direct Postgres-backed reads and writes from server-side code
- typed mock fallback behavior when `DATABASE_URL` is absent
- visible runtime mode badge: `Live DB`, `Mock`, or `Hybrid Demo`

## Current Scope

Implemented product surfaces:

- overview dashboard
- studies list
- study detail
- study workspace
- recruitment forecast
- scenario library
- scenario comparison
- data quality monitor
- feasibility workspace:
  - dashboard
  - program
  - sites
  - protocol
  - blockers
  - documents
  - governance
  - handoff
  - evidence

Implemented behavior:

- server-rendered page routes
- API routes under `app/api`
- server actions for workspace and feasibility updates
- direct SQL query/service layers under `lib`
- deterministic forecast generation
- scenario reads from persisted workspace assumptions
- feasibility read/write flows backed by dedicated feasibility tables

## Runtime Shape

The app is currently server-first.

- reads happen through direct SQL from server code
- study and data-quality views read dbt marts
- feasibility views read operational `clinspace` tables
- writes are handled through server actions and route handlers

There is no separate active backend service in `apps/api`. The web app currently owns the runtime application layer.

## Important Directories

- `app/`
  App Router pages, layouts, route handlers, and server actions.
- `lib/`
  Query, service, forecast, scenario, workspace, and feasibility logic.
- `app/api/`
  JSON APIs for study, forecast, scenario, data-quality, and feasibility surfaces.

## Current Limitations

- no auth or authorization layer
- no dedicated frontend test suite
- no optimistic mutation UX on form-heavy flows
- no first-class scenario lifecycle workflow yet
- no scalable pagination/filtering on larger feasibility lists

## Local Development

Typical flow:

```bash
cd apps/web
npm install
npm run dev
```

The app reads live data when `DATABASE_URL` is configured in `apps/web/.env.local`. Otherwise it falls back to mock data.

`DBT_MART_SCHEMA` defaults to `marts`, matching the dbt mart schema configured in `/Users/pravinsail/selfhosted/clinspace/dbt/dbt_project.yml`.

Workspace and protocol forms surface explicit save, validation, and failure messages for database-backed writes.
