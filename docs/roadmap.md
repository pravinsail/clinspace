# ClinSpace Roadmap

As of April 18, 2026

## Purpose

This document is the current roadmap for ClinSpace. It consolidates:

- what is actually implemented in the repository
- the main gaps and tech debt identified in the latest audit
- additional documentation and repo drift found during review
- compliance-safe AI opportunities that fit the product direction

It should be read together with:

- [workspace-product-audit.md](/Users/pravinsail/selfhosted/clinspace/docs/workspace-product-audit.md:1)
- [architecture.md](/Users/pravinsail/selfhosted/clinspace/docs/architecture.md:1)
- [mvp.md](/Users/pravinsail/selfhosted/clinspace/docs/mvp.md:1)

## Current State

ClinSpace already has a working vertical slice:

1. raw ClinicalTrials.gov payload ingestion
2. metadata registration and staging loads into Postgres
3. dbt normalization and data-quality marts
4. a Next.js app with study overview, study detail, workspace, forecast, scenarios, and data-quality pages
5. matching JSON API routes for those surfaces

The immediate product opportunity is not broadening scope first. It is hardening this slice so it behaves like a dependable feasibility workflow instead of a promising prototype with uneven maturity.

## What The Review Confirmed

The latest major document, [workspace-product-audit.md](/Users/pravinsail/selfhosted/clinspace/docs/workspace-product-audit.md:1), is directionally correct and should remain the baseline debt review. This repo scan confirmed the following points from that audit:

- the app reads dbt marts directly, not the canonical `clinspace.studies` or `clinspace.study_sites` tables
- workspace assumptions are append-only and currently double as scenario storage
- the web app has no real auth, authorization, audit trail, or workflow governance
- tests are largely absent outside dbt data constraints
- the repo contains environment and build artifacts that increase review noise

This review also found additional drift that should now be treated as roadmap input, not just cleanup:

- `README.md` still carries a few stale or broken documentation references
- `apps/web/README.md` still describes only the first app slice even though the app is much broader now
- `scripts/README.md` mentions `synthesize/`, but that directory does not exist
- the root layout mentions `data/curated/`, but that directory does not exist in the current workspace
- `apps/api/` still exists as a placeholder without an active backend service

## Highest-Priority Gaps

### 1. Product and serving-layer clarity

The codebase still has an unresolved architecture question:

- dbt marts are the active serving layer for the app
- canonical tables exist but are not the operational source of truth for reads

This affects schema design, API planning, and future write paths. The roadmap should force a decision instead of letting both patterns coexist indefinitely.

### 2. Environment and setup reliability

The app defaults to `DBT_MART_SCHEMA=clinspace_marts` in:

- [study-queries.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/study-queries.ts:6)
- [data-quality-queries.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/data-quality-queries.ts:6)

But dbt materializes marts under schema `marts` in:

- [dbt_project.yml](/Users/pravinsail/selfhosted/clinspace/dbt/dbt_project.yml:1)

That mismatch is still the fastest way to break local live mode.

### 3. Scenario model immaturity

The current scenario model is still not first-class:

- latest workspace record is treated as the active planning state
- scenario comparison defaults to `Baseline` and `Revised`, which may not exist
- there is no create-from-existing, rename, archive, baseline flag, or recommendation flag flow

Relevant files:

- [scenario-service.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/scenario-service.ts:1)
- [scenario-queries.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/scenario-queries.ts:1)
- [compare/page.tsx](/Users/pravinsail/selfhosted/clinspace/apps/web/app/studies/[sourceStudyId]/scenarios/compare/page.tsx:1)

### 4. Validation and workflow integrity

The workspace form still lacks a proper validation and save-state model:

- form values are parsed permissively
- invalid numeric values silently collapse to `null`
- there is no user-visible success, error, or conflict state
- mock mode accepts saves without true persistence

Relevant files:

- [workspace/actions.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/app/studies/[sourceStudyId]/workspace/actions.ts:1)
- [workspace/page.tsx](/Users/pravinsail/selfhosted/clinspace/apps/web/app/studies/[sourceStudyId]/workspace/page.tsx:1)

### 5. Testing and upgrade debt

The current web app package is very light:

- only `dev`, `build`, `start`, and `lint` scripts exist
- no test runner is configured
- no business-logic unit tests exist for forecast, workspace, or service logic

Relevant files:

- [package.json](/Users/pravinsail/selfhosted/clinspace/apps/web/package.json:1)
- [forecast.ts](/Users/pravinsail/selfhosted/clinspace/apps/web/lib/forecast.ts:1)

There is also a dependency risk signaled in `package-lock.json` for the pinned Next.js line, so framework upgrade planning should be part of the hardening phase rather than deferred indefinitely.

### 6. Governance and compliance readiness

The project is still a showcase/prototype from a governance standpoint:

- no authentication
- no authorization
- no field-level provenance for user edits
- no approval workflow
- no explicit compliance boundary for future AI features

That is acceptable for the current stage, but it must remain an explicit constraint in future scope.

## Documentation Debt To Fix Alongside Product Debt

The documentation set now needs consolidation, not just more files.

### Keep and treat as current

- [workspace-product-audit.md](/Users/pravinsail/selfhosted/clinspace/docs/workspace-product-audit.md:1)
- module docs for 05 through 09 as implementation snapshots

### Update soon

- [README.md](/Users/pravinsail/selfhosted/clinspace/README.md:1)
- [apps/web/README.md](/Users/pravinsail/selfhosted/clinspace/apps/web/README.md:1)
- [scripts/README.md](/Users/pravinsail/selfhosted/clinspace/scripts/README.md:1)
- [supabase/README.md](/Users/pravinsail/selfhosted/clinspace/supabase/README.md:1)

### Specific fixes needed

- replace stale “future” wording where features already exist
- align folder descriptions with what actually exists in the repo
- document the real serving path: dbt marts plus Next.js direct SQL
- document mock mode versus live mode behavior more explicitly
- document compliance boundaries for public, synthetic, and future internal data

## Roadmap Phases

## Phase 1: Stabilize The Existing Vertical Slice

Objective:

Make the current public-data-to-forecast workflow reliable, runnable, and accurately documented.

Priority work:

- resolve the dbt schema and app query contract without manual patching
- refresh stale docs and remove misleading wording where features already exist
- add unit tests for forecast logic and smoke tests for service/query layers
- add happy-path tests for ingestion and staging scripts
- make mock/live mode explicit in UI copy and docs
- review and upgrade framework dependencies with known risk indicators

Exit criteria:

- a new contributor can follow setup docs and get live reads working consistently
- core forecast and workspace logic has automated regression coverage
- repo docs match the actual product state

## Phase 2: Formalize Scenario Planning

Objective:

Turn the workspace plus scenario features into a coherent planning workflow.

Priority work:

- separate draft workspace state from saved scenarios
- introduce explicit scenario lifecycle fields:
  - baseline
  - candidate
  - recommended
  - archived
- add create, clone, rename, archive, and compare selection flows
- add validation, save confirmation, and last-saved feedback
- stop relying on hard-coded comparison defaults

Exit criteria:

- a user can create and manage multiple scenarios without implicit naming conventions
- comparison works through UI selection instead of fragile query-string assumptions

## Phase 3: Improve Analyst Usability

Objective:

Make the existing surfaces useful for repeated review, not just demo walkthroughs.

Priority work:

- add search, filtering, sorting, and pagination on study and issue views
- add forecast and scenario charts
- link data-quality issues back to impacted studies and sites
- add CSV and JSON exports
- add better loading, empty, and error states

Exit criteria:

- an analyst can find, inspect, compare, and export a study scenario without needing code knowledge

## Phase 4: Add Governance-Ready Foundations

Objective:

Prepare the product for more realistic internal-style usage without overbuilding enterprise controls too early.

Priority work:

- add authentication and role-aware access boundaries
- add field-level change history for workspace/scenario edits
- add rationale capture and approval-ready audit views
- define data classes:
  - public
  - synthetic
  - internal sensitive
- define which datasets and prompts are allowed to leave the trust boundary

Exit criteria:

- scenario changes are attributable
- governance review is possible without reconstructing state from timestamps alone

## Phase 5: Expand Data Platform Depth

Objective:

Extend beyond the single-source slice only after the product core is stable.

Priority work:

- add a second source path such as AACT
- add synthetic operational data generation workflows that actually exist in the repo
- decide whether canonical tables or dbt marts own long-term serving responsibilities
- add orchestration for fetch, parse, load, and dbt runs
- add benchmark and historical fact tables to support richer forecasting

Exit criteria:

- the platform can ingest and reconcile more than one source family
- the operating model for data serving is explicit and durable

## Compliance-Safe AI Roadmap

AI should be introduced as an assistive and explainable layer, not as an ungoverned decision engine.

### Good near-term AI use cases

- data-quality explanation assistant
  - explain issue codes, impacted fields, and likely remediation steps using existing mart outputs
- scenario rationale drafting
  - generate human-readable summaries of what changed between two scenarios
- forecast driver explanation
  - explain which assumptions most influenced the forecast delta using deterministic model outputs
- planning copilot for workspace inputs
  - suggest which fields a user should review when startup days, site counts, or country mix look inconsistent
- ingestion mapping assistant
  - propose status or country mappings for unmapped values, but require user approval before persistence
- study briefing assistant
  - summarize normalized public study data into a PM or feasibility-ready brief

These fit the current product because they are grounded in existing structured data and can remain explainable.

### AI use cases to defer until governance is in place

- autonomous scenario recommendations written directly into the system
- black-box enrollment predictions with no driver explanation
- free-form copilots operating over future internal sensitive datasets
- automatic issue resolution without human approval
- any feature that sends internal or regulated operational data to third-party models without explicit controls

### Compliance guardrails for future AI features

- keep public, synthetic, and internal-sensitive data clearly tagged
- default to retrieval over approved structured sources, not unconstrained prompting
- require human review before any persisted mapping, recommendation, or scenario change
- log prompt context, model output, approver, and affected records for write-affecting flows
- prefer deterministic calculations for forecasts and use AI for explanation, summarization, and guided review
- do not position AI output as regulatory, medical, or operational truth

### Recommended AI milestone order

1. Explain existing rules and outputs.
2. Summarize deltas and quality findings.
3. Suggest candidate actions with approval.
4. Only later consider optimization or recommendation ranking.

## Decisions That Should Be Made Explicitly

1. Is the long-term serving layer dbt marts, canonical Postgres tables, or both with clear contracts?
2. Is `apps/api` becoming a real boundary, or should it be removed from the repo narrative?
3. Is the next milestone hardening the current slice, or expanding into new sources and synthetic data generation?
4. Should scenario persistence model drafts and saved scenarios separately?
5. What is the project’s explicit AI trust boundary once internal data is introduced?

## Recommended Immediate Backlog

1. Create one source-of-truth doc set: keep this roadmap, keep the audit, and refresh the stale READMEs.
2. Fix the dbt schema/app schema contract so live mode works by default.
3. Add forecast, workspace, and scenario logic tests.
4. Redesign scenario persistence semantics before adding more scenario UI.
5. Add validation and save-state UX to the workspace form.
6. Define and document AI guardrails before adding any assistant layer.

## Bottom Line

ClinSpace does not need a larger idea list right now. It needs consolidation.

The product already demonstrates a credible feasibility workflow on public registry data plus deterministic planning assumptions. The highest-value roadmap is to make that slice reliable, explainable, governable, and accurately documented, then add compliance-safe AI assistance on top of that foundation rather than treating AI as the foundation itself.
