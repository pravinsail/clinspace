# Module 07A: Study Workspace

## Purpose

Create the first editable study assumption layer that can feed future recruitment and startup forecasting.

## Current Implementation

The app now includes:

- a persisted `study_workspace_assumptions` table
- workspace queries and service layer
- a workspace API route
- a server action for saving baseline assumptions
- a study workspace page with editable baseline inputs

## Files

- `supabase/migrations/0004_study_workspace.sql`
- `apps/web/lib/workspace.ts`
- `apps/web/lib/workspace-queries.ts`
- `apps/web/lib/workspace-service.ts`
- `apps/web/app/studies/[sourceStudyId]/workspace/actions.ts`
- `apps/web/app/studies/[sourceStudyId]/workspace/page.tsx`
- `apps/web/app/api/studies/[sourceStudyId]/workspace/route.ts`

## Immediate Next Task

Use these persisted assumptions to produce:

1. monthly recruitment forecast
2. startup lag forecast
3. baseline vs revised scenario comparison
