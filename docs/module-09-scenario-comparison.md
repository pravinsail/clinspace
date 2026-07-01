# Module 09A: Scenario Persistence and Comparison

## Purpose

Move from a single baseline assumption set to multiple named scenarios that can be compared side by side.

## Current Implementation

The app now includes:

- scenario list queries
- scenario comparison service
- scenarios API route
- compare API route
- scenario library page
- scenario comparison page

## Files

- `apps/web/lib/scenario-queries.ts`
- `apps/web/lib/scenario-service.ts`
- `apps/web/app/api/studies/[sourceStudyId]/scenarios/route.ts`
- `apps/web/app/api/studies/[sourceStudyId]/scenarios/compare/route.ts`
- `apps/web/app/studies/[sourceStudyId]/scenarios/page.tsx`
- `apps/web/app/studies/[sourceStudyId]/scenarios/compare/page.tsx`

## Immediate Next Task

Add first-class scenario creation flow:

1. clone baseline into revised scenario
2. edit revised scenario independently
3. show numeric deltas across assumptions and forecast outputs
