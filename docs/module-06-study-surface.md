# Module 06A: Study Overview and Detail Surface

## Purpose

Expose the first study-facing UI and API layer on top of live mart data.

## Current Implementation

The app now includes:

- study overview page
- study detail page
- studies API route
- study detail API route
- server-side study service with database and mock fallback modes

## Files

- `apps/web/lib/studies.ts`
- `apps/web/lib/study-queries.ts`
- `apps/web/lib/study-service.ts`
- `apps/web/app/studies/page.tsx`
- `apps/web/app/studies/[sourceStudyId]/page.tsx`
- `apps/web/app/api/studies/route.ts`
- `apps/web/app/api/studies/[sourceStudyId]/route.ts`

## Immediate Next Task

Start the actual study workspace:

1. baseline study assumptions form
2. scenario creation and persistence
3. recruitment forecast output tied to a selected study
