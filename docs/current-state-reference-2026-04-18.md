# ClinSpace Current State Reference

**Date:** 2026-04-18  
**Purpose:** single-document reference for current features, functions, technical stack, tech debt, and documentation updates still needed

## Executive Summary

ClinSpace is no longer just a roadmap prototype. The repository now contains a working feasibility-oriented product slice with:

- raw ClinicalTrials.gov ingestion
- metadata registration and staging loads
- dbt normalization and data-quality marts
- a Next.js study and planning application
- a dedicated feasibility workspace with read and write surfaces
- deterministic recruitment forecasting
- scenario storage and comparison

The main remaining gap is not feature absence. It is product hardening:

- clearer runtime contracts
- stronger validation
- better persistence UX
- test coverage
- governance and audit foundations

## Current Feature Inventory

### 1. App shell and navigation

Implemented in the web app:

- overview landing page
- top-level navigation
- branded dashboard shell
- route-based navigation into studies, forecast, scenarios, data quality, and feasibility

Current assessment:

- suitable for internal demo and product iteration
- not yet a full analyst shell because it lacks auth state, workspace switching, filters, breadcrumbs, and richer navigation context

### 2. Study overview and study detail

Implemented:

- studies list
- study detail page
- normalized site footprint display
- navigation into workspace, forecast, scenarios, and feasibility

Current assessment:

- core study browsing is in place
- still lacks search, sorting, pagination, drilldowns, and portfolio-level framing

### 3. Workspace and planning assumptions

Implemented:

- study workspace page
- assumption capture for recruitment, startup, screen-fail, dropout, site count, country mix, and protocol complexity inputs
- server action persistence when `DATABASE_URL` is configured
- mock fallback when no database is configured
- extensibility support from later workspace migrations

Current assessment:

- useful as a planning input surface
- still behaves more like append-only scenario storage than a mature draft-and-publish workflow

### 4. Recruitment forecast

Implemented:

- deterministic forecast generation
- best/base/worst scenario outputs
- monthly enrollment assumptions transformed into completion projections
- forecast API route and page

Current assessment:

- explainable and serviceable for MVP
- not benchmark-driven and not statistically calibrated
- no charts, confidence bands, or validation against real historical datasets

### 5. Scenario library and comparison

Implemented:

- scenario list
- persisted scenario reads from workspace assumptions
- scenario comparison page
- automatic comparison fallback to available scenarios

Current assessment:

- comparison works
- lifecycle management is still incomplete: no clone, rename, archive, baseline flag, or recommended flag flow

### 6. Data quality monitor

Implemented:

- normalization issues page
- issue summary page/API
- dbt-backed quality marts

Current assessment:

- useful as a visibility layer
- still lacks operational triage, ownership, exception handling, and resolution workflow

### 7. Feasibility workspace

Implemented:

- feasibility dashboard
- program scoring page
- sites page
- protocol-fit page
- blockers page
- documents page
- governance page
- handoff page
- evidence page

Implemented behavior:

- assessment snapshots from database or mock mode
- write surfaces for document status, blocker status, governance decisions, handoff updates, evidence creation, capability updates, and protocol-fit updates
- weighted program scoring
- merged manual and derived blocker presentation
- site scoring and recommendation surfaces
- mock data coverage for draft, in-review, and approved study states

Current assessment:

- this is now a real product slice, not just documentation intent
- usability and workflow depth still need hardening before it behaves like a durable operations workspace

## Current Functional Inventory

### Data ingestion functions

- fetch raw ClinicalTrials.gov payloads
- persist raw payload files and metadata sidecars
- register raw-source metadata in ingestion tables
- parse raw payloads into staging CSVs
- load staging CSVs into Postgres staging tables

### Normalization and transformation functions

- standardize statuses, phases, and countries
- normalize study and site records through dbt
- generate `studies` and `study_sites` serving marts
- generate normalization issue and summary marts

### Study and workspace functions

- list studies and study details
- capture workspace assumptions
- persist workspace rows in live mode
- expose mock-mode fallbacks in no-DB environments

### Forecast and scenario functions

- generate deterministic recruitment forecasts
- load scenario lists
- compare two scenarios against the same study

### Feasibility functions

- load latest feasibility assessment per study
- load documents, program items, sites, capability assessments, performance profiles, protocol-fit assessments, evidence, blockers, governance decisions, and handoff packages
- update mutable feasibility records through server actions and API routes
- compute readiness and derived blockers
- surface role-relevant metrics and recommendations

## Current Technical Stack

### Frontend and application runtime

- Next.js 15
- React 18
- TypeScript
- App Router
- server-rendered route handlers and server actions

### Database and query layer

- PostgreSQL
- `pg` for direct SQL access from the app
- SQL-first access pattern from server-side code

### Data transformation

- dbt Postgres
- staged, intermediate, and mart model layout
- seed-based normalization references

### Ingestion and operational scripting

- Python 3 standard library scripts
- Bash scripts for migrations and dbt orchestration
- `psql` for SQL execution and load workflows

### Persistence and schema ownership

- schema migrations under [supabase/migrations](/Users/pravinsail/selfhosted/clinspace/supabase/migrations)
- application logic under [apps/web/lib](/Users/pravinsail/selfhosted/clinspace/apps/web/lib)
- raw and staging artifacts under [data](/Users/pravinsail/selfhosted/clinspace/data)

## Current Repository Function Map

### `apps/web`

Primary application surface:

- UI pages
- API routes
- server actions
- service/query layers
- forecast logic
- scenario logic
- feasibility workspace logic

### `apps/api`

Current state:

- placeholder only
- no active backend service implementation yet

### `scripts`

Current operational backend:

- ingest raw source data
- parse source payloads
- load staging tables
- run local migration and dbt flows

### `dbt`

Transformation ownership:

- reference seeds
- staging models
- intermediate models
- serving marts
- data-quality marts

### `supabase/migrations`

Database contract ownership:

- ingestion schema
- staging schema
- canonical schema
- workspace schema
- feasibility schema
- workspace extensibility and import tracking

## Confirmed Tech Debt

### Product and UX debt

- no optimistic save state or instant mutation feedback on form-heavy pages
- limited success, error, and validation messaging
- sites and protocol pages expose always-open per-site editors that will not scale
- evidence and blockers views lack pagination or large-list handling
- study and issue views still lack search, sort, and filters

### Validation and workflow debt

- numeric form parsing is permissive and often degrades invalid input to `null`
- there is no explicit form-level validation layer
- mock mode still allows flows that resemble persistence without durable writes
- protocol page can fail entirely when forecast data is unavailable

### Data and architecture debt

- the app uses dbt marts for study and data-quality reads, while feasibility reads operational `clinspace` tables
- the long-term serving layer is still not explicit
- scenario persistence still doubles as workspace persistence
- there is no first-class scenario lifecycle model
- `DBT_MART_SCHEMA` defaults to `clinspace_marts` while dbt materializes marts under `marts`

### Testing and reliability debt

- no dedicated application test runner is configured
- no unit coverage for forecast, scenario, workspace, or feasibility logic
- Python ingestion scripts do not have meaningful automated coverage
- reliability currently depends heavily on manual build checks and dbt constraints

### Governance and compliance debt

- no authentication
- no authorization
- no role-restricted write paths
- no audit trail or provenance for mutable feasibility actions
- no explicit trust-boundary rules for future AI-assisted flows

## Needed Updates Still Required

### Product updates needed

- define a real scenario model with lifecycle fields and clear draft vs saved-state behavior
- add save-state UX, validation feedback, and graceful failures to server-action flows
- add collapsible or drawer-based editors for per-site feasibility updates
- add evidence edit/delete flows
- add weight validation and stronger business-rule enforcement
- add pagination, filtering, and charting on core analyst screens

### Platform updates needed

- fix the dbt schema/app query mismatch
- define the serving-layer contract clearly
- decide the long-term role of `apps/api`
- add automated tests for core business logic and ingestion happy paths
- add audit/provenance columns and role-aware controls to mutable tables

### Documentation updates needed

These files should be refreshed because they are behind the repo:

- [README.md](/Users/pravinsail/selfhosted/clinspace/README.md:1)
- [apps/web/README.md](/Users/pravinsail/selfhosted/clinspace/apps/web/README.md:1)
- [apps/api/README.md](/Users/pravinsail/selfhosted/clinspace/apps/api/README.md:1)
- [docs/architecture.md](/Users/pravinsail/selfhosted/clinspace/docs/architecture.md:1)
- [docs/mvp.md](/Users/pravinsail/selfhosted/clinspace/docs/mvp.md:1)
- [docs/local-setup.md](/Users/pravinsail/selfhosted/clinspace/docs/local-setup.md:1)

### Documentation corrections needed

- README-level summaries should include the feasibility workspace as implemented functionality
- web-app docs should describe the real app surface, not only the first slice
- architecture docs should explain current runtime behavior, not only intended layering
- MVP docs should distinguish completed work from still-aspirational items
- local setup docs should stop treating schema mismatch as a manual fix and instead document the correct expected contract

## Recommended Priority Order

1. Update documentation so the repo description matches the implemented product.
2. Fix environment and schema-contract issues so live mode is reliable.
3. Harden workflow integrity with validation, save feedback, and graceful error handling.
4. Improve analyst usability with scalable editors, pagination, filters, and charts.
5. Add governance foundations: auth, provenance, and role-aware writes.
6. Add automated test coverage before broadening feature scope further.

## Bottom Line

ClinSpace currently has a working feasibility-centric vertical slice with meaningful product breadth.

The most important work now is not discovering more missing features. It is consolidating the documentation, reducing runtime ambiguity, and hardening the implementation so the existing product behaves predictably and scales beyond demo usage.
