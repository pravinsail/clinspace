# Module 05A: App Shell and Data Quality Surface

## Purpose

Create the first user-facing application slice on top of the ingestion, normalization, and data quality backend work.

## Current Implementation

The web app now includes:

- a minimal Next.js shell
- homepage overview
- data quality monitor page
- API routes for issue detail and summary
- typed mock data contracts that mirror dbt mart outputs
- a server-side data service seam for later Postgres/dbt integration
- a `pg`-based database access path gated by `DATABASE_URL`

## Files

- `apps/web/app/layout.tsx`
- `apps/web/app/page.tsx`
- `apps/web/app/data-quality/page.tsx`
- `apps/web/app/api/data-quality/issues/route.ts`
- `apps/web/app/api/data-quality/summary/route.ts`
- `apps/web/lib/data-quality.ts`
- `apps/web/lib/data-quality-service.ts`
- `apps/web/lib/db.ts`
- `apps/web/lib/data-quality-queries.ts`
- `apps/web/.env.example`

## Immediate Next Task

Connect the app to a real Postgres instance and point the quality service at live mart objects.

Recommended sequence:

1. run dbt seeds and marts in Postgres
2. ensure `normalization_issues` and `issue_summary` are queryable to the app user
3. set `DATABASE_URL`
4. replace or qualify object names if schema prefixes are required
