# ClinSpace Documentation And Tech-Debt Reassessment

**Date:** 2026-04-18  
**Basis:** current repo contents, current docs, and a fresh `apps/web` production build

## Summary

The latest documentation is only partially current.

The repo now contains a materially larger product than the older audit and README-style docs describe. The main change is a real feasibility workspace with dedicated pages and write paths for:

- dashboard
- program scoring
- sites
- protocol fit
- blockers
- documents
- governance
- handoff
- evidence

The build currently passes in `apps/web`, and the feasibility workspace is not just design intent. It has:

- registered UI routes
- matching API routes
- server actions
- database query/update functions
- seeded feasibility schema and mock datasets

## What Is Confirmed In Place

### Product and app surfaces

- Study overview, study detail, workspace, forecast, scenarios, scenario comparison, and data-quality surfaces are in place.
- Feasibility workspace routes are implemented under [apps/web/app/studies/[sourceStudyId]/feasibility](/Users/pravinsail/selfhosted/clinspace/apps/web/app/studies/[sourceStudyId]/feasibility).
- Matching feasibility API routes are implemented under [apps/web/app/api/studies/[sourceStudyId]/feasibility](/Users/pravinsail/selfhosted/clinspace/apps/web/app/api/studies/[sourceStudyId]/feasibility).
- The current production build succeeds from [apps/web/package.json](/Users/pravinsail/selfhosted/clinspace/apps/web/package.json:1).

### Data and schema

- Feasibility schema exists in [supabase/migrations/0006_feasibility_workspace.sql](/Users/pravinsail/selfhosted/clinspace/supabase/migrations/0006_feasibility_workspace.sql:1).
- Workspace extensibility and import-run migrations also exist in [0007_workspace_extensibility.sql](/Users/pravinsail/selfhosted/clinspace/supabase/migrations/0007_workspace_extensibility.sql:1) and [0008_workspace_import_runs.sql](/Users/pravinsail/selfhosted/clinspace/supabase/migrations/0008_workspace_import_runs.sql:1).
- Mock feasibility datasets exist for three study states in [apps/web/lib/feasibility/mock-data.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/feasibility/mock-data.ts:1):
  - `NCT00000002` in review
  - `NCT00000001` draft / issue-heavy
  - `NCT00000003` approved / closed-loop example

### Write paths

- Server actions exist for document, blocker, governance, handoff, evidence, capability, and protocol-fit updates in [actions.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/app/studies/[sourceStudyId]/feasibility/actions.ts:1).
- Query-layer write functions exist in [apps/web/lib/feasibility/queries.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/feasibility/queries.ts:1).
- Upsert-based write behavior is in place for site capability and protocol-fit data.

## Tech Debt Still Valid

These debt items are still supported by the codebase review.

### High priority

- No optimistic or client-side save feedback on feasibility forms. Current actions only revalidate pages after round-trips.
- Per-site forms on sites and protocol pages are always expanded, so the UI will degrade with larger site sets.
- Rule-derived blockers still cannot be acknowledged or snoozed independently because they are computed, not persisted.
- Validation remains permissive. Invalid numeric inputs collapse to `null` in workspace and feasibility actions instead of producing user-visible errors.
- No auth, role-based access control, or edit provenance exists for mutable feasibility actions.

### Medium priority

- Evidence can be created but still cannot be edited or deleted.
- Program weights are stored and used, but there is still no total-weight validation.
- Handoff date correction is still missing from the UI flow.
- Evidence and blocker lists still have no pagination or scaling strategy.
- Protocol page still hard-couples to forecast loading and returns `notFound()` if forecast data is unavailable.

### Structural debt

- The app still reads dbt marts for core study/data-quality views while feasibility reads operational tables. The serving-layer boundary is still not fully settled.
- The `DBT_MART_SCHEMA` default still conflicts with dbt's configured `marts` schema in:
  - [apps/web/lib/study-queries.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/study-queries.ts:1)
  - [apps/web/lib/data-quality-queries.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/data-quality-queries.ts:1)
  - [dbt/dbt_project.yml](/Users/pravinsail/selfhosted/clinspace/dbt/dbt_project.yml:1)
- There is still no real automated app test suite beyond build/lint and dbt constraints.

## Documentation Items That Are Now Outdated

These items should no longer be treated as current debt statements.

- The claim that `scripts/synthesize/` does not exist is outdated. The directory is present in the current repo.
- The claim that `data/curated/` does not exist is outdated. The directory is present in the current repo.
- The older scenario-comparison concern about hard-coded `Baseline` and `Revised` defaults is outdated. Current comparison logic falls back to first and second available scenarios in [apps/web/lib/scenario-service.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/scenario-service.ts:1).
- The `NCT00000002` mock-data gap in [docs/feasibility-v02-completion.md](/Users/pravinsail/selfhosted/clinspace/docs/feasibility-v02-completion.md:1) is outdated. `NCT00000002` is now fully populated across documents, program items, sites, capabilities, performance, protocol, evidence, blockers, governance, and handoff.

## Documentation Gaps Still Needing Update

- [README.md](/Users/pravinsail/selfhosted/clinspace/README.md:1) still under-represents the feasibility workspace in its implementation summary.
- [apps/web/README.md](/Users/pravinsail/selfhosted/clinspace/apps/web/README.md:1) is clearly stale and only describes the earliest app slice.
- [docs/architecture.md](/Users/pravinsail/selfhosted/clinspace/docs/architecture.md:1) still reads as an intended design more than the current runtime shape.
- [docs/mvp.md](/Users/pravinsail/selfhosted/clinspace/docs/mvp.md:1) still lists several capabilities as target-MVP items even though feasibility workspace functionality now exists in code.
- [docs/local-setup.md](/Users/pravinsail/selfhosted/clinspace/docs/local-setup.md:1) still documents manual query edits for schema mismatch instead of treating the env/schema contract as a product bug to eliminate.

## New Improvement Areas To Add

These gaps are real and should be added explicitly to the debt list if they are not already being tracked elsewhere.

- Add a test runner and unit coverage for `forecast`, `scenario-service`, `workspace-service`, and feasibility scoring logic.
- Add explicit success, error, and validation states to server-action forms instead of silent no-op/null coercion.
- Add graceful degradation on the protocol page when forecast data is missing but feasibility data exists.
- Add a documented runtime contract for which reads come from dbt marts versus operational `clinspace` tables.
- Consolidate the doc set so there is one current assessment document and one roadmap, rather than overlapping snapshots that drift quickly.
- Decide whether `apps/api` remains a placeholder or should be removed from the documented architecture until it becomes active.

## Recommended Priority Order

1. Fix doc accuracy first:
   refresh README, `apps/web/README.md`, architecture, and MVP wording to reflect the feasibility workspace that already exists.
2. Fix environment reliability:
   remove the mart-schema mismatch so live mode works without manual edits.
3. Fix workflow integrity:
   add validation, save-state feedback, and graceful failure handling on form-heavy pages.
4. Fix product scale issues:
   collapse per-site editors, add pagination, and support evidence edits.
5. Fix governance readiness:
   add auth, provenance, and role-aware write restrictions before expanding workflow scope further.

## Reassessment Outcome

ClinSpace is ahead of some of its older docs and behind on workflow hardening.

The main repo-level improvement now needed is not more feature sprawl. It is:

- documentation consolidation
- environment contract cleanup
- validation and UX hardening
- test coverage
- governance foundations

That should be treated as the current gap set.
