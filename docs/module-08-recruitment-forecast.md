# Module 08A: Recruitment Forecast

## Purpose

Generate a first-pass feasibility forecast using persisted study workspace assumptions.

## Modeling Choices

Applied as requested:

1. best/base/worst case scenarios
2. country-weighted allocation
3. startup lag split into IRB, contract, and site activation

## Current Implementation

The app now includes:

- forecast model types and deterministic engine
- forecast service layer
- forecast API route
- forecast page
- workspace inputs for IRB, contract, and site activation

## Files

- `supabase/migrations/0005_workspace_forecast.sql`
- `apps/web/lib/forecast.ts`
- `apps/web/lib/forecast-service.ts`
- `apps/web/app/api/studies/[sourceStudyId]/forecast/route.ts`
- `apps/web/app/studies/[sourceStudyId]/forecast/page.tsx`

## Notes

This first forecast is deterministic, not probabilistic. It is intended to be explainable and stable enough for product iteration before introducing more advanced modeling.

## Immediate Next Task

Move from one baseline assumption set to true multi-scenario persistence:

1. save revised scenarios separately
2. compare baseline vs revised workspace inputs
3. show scenario deltas in the forecast view
