# ClinSpace Workspace Product Audit

As of April 17, 2026

## Purpose

This document describes the current ClinSpace workspace as a PM-facing product and engineering audit. It is based on the code and files present in the local workspace, not only the aspirational module docs. The goal is to support roadmap planning, tech debt assessment, and upgrade decisions.

## Executive Summary

ClinSpace is currently a narrow but coherent vertical slice of a clinical trial feasibility platform. The repository already implements:

- a raw-source ingestion path for ClinicalTrials.gov
- staging loads into Postgres
- dbt normalization and data-quality marts
- a Next.js web app with study, workspace, forecast, scenario, and data-quality pages
- JSON APIs for those same surfaces

The product is no longer just a data-quality demo. It now has a basic study operations workflow:

1. fetch or place raw ClinicalTrials.gov payloads
2. register payload metadata in ingestion tables
3. parse payloads into staging CSVs
4. load staging CSVs into Postgres
5. transform with dbt into study and quality marts
6. view studies in the web app
7. capture study planning assumptions
8. generate a deterministic best/base/worst recruitment forecast
9. compare saved scenarios

The main product risk is not lack of direction; it is uneven maturity across layers. The data pipeline is more real than the product docs imply, while parts of the app still present themselves as mock-first even when database-backed paths exist. The core roadmap opportunity is to harden the existing vertical slice rather than broadening scope too quickly.

## Current Product Scope

### What is implemented

- ClinicalTrials.gov raw API fetch script
- Raw source metadata registration into ingestion tables
- Postgres schemas for ingestion, staging, canonical entities, and workspace assumptions
- dbt staging, intermediate, core mart, and data-quality models
- Reference seeds for status normalization and country mapping
- Web pages for:
  - overview
  - studies list
  - study detail
  - study workspace
  - recruitment forecast
  - scenario library
  - scenario comparison
  - data quality
- API routes for each of those surfaces
- Server-side fallback to typed mock data when `DATABASE_URL` is missing

### What is partially implemented

- Scenario management:
  - scenarios are stored as rows in `clinspace.study_workspace_assumptions`
  - there is no dedicated clone, rename, delete, baseline flag, or recommended flag workflow
- Workspace persistence:
  - form saves to database only when `DATABASE_URL` is configured
  - in mock mode, the save action returns data but does not persist anything
- Forecasting:
  - implemented as deterministic rules, not historical benchmark matching
  - no charting, exports, confidence bands, or calibration layer
- Data quality:
  - implemented as dbt marts and UI/API surfaces
  - no triage workflow, resolution workflow, ownership, or exceptions queue

### What is still aspirational in docs but not implemented

- upload/import UI for CSV, Excel, and JSON
- AACT ingestion
- synthetic ops data generation workflows
- internal benchmark engine
- portfolio dashboard
- site and country scoring
- recommendation engine
- auth and collaboration
- admin configuration
- explainability layer beyond visible formulas

## Product Architecture

## Stack

- Frontend and server app: Next.js 15, React 18, TypeScript
- Database access in app: `pg`
- Database: PostgreSQL
- Data transformation: dbt Postgres
- Ingestion and loaders: Python 3 standard library scripts
- Operational shell scripts: Bash
- Data storage in repo:
  - `data/raw` for immutable source payloads
  - `data/staging` for parsed CSV intermediates

## Runtime Shape

- The web app is a server-rendered Next.js App Router application.
- Data access is server-only and reads directly from Postgres using SQL.
- There is no separate deployed API service in `apps/api`; that folder is only a placeholder README.
- The canonical product logic currently lives in four places:
  - SQL migrations
  - dbt models
  - Python ingestion scripts
  - TypeScript service/query layers in `apps/web/lib`

## High-Level Data Flow

1. `scripts/ingest/clinicaltrials_gov_fetch.py` fetches raw JSON and writes a metadata sidecar.
2. `scripts/ingest/load_raw_metadata.py` registers the payload in ingestion tables.
3. `scripts/clean/parse_ctgov_to_staging.py` converts raw JSON to `ctgov_studies.csv` and `ctgov_locations.csv`.
4. `scripts/clean/load_ctgov_staging_to_postgres.py` loads those CSVs into `clinspace.stg_ctgov_*`.
5. dbt seeds and models standardize statuses, countries, studies, sites, and quality issues.
6. Next.js pages and API routes query the dbt marts and workspace tables directly.
7. Workspace inputs feed the forecast engine and scenario comparison views.

## Repository Areas

### `apps/web`

The real application. Contains UI pages, API routes, query logic, service orchestration, typed mock contracts, and the deterministic recruitment forecast engine.

### `apps/api`

Currently unused. Only a README exists. This suggests the repo originally expected a separate backend service that has not been created.

### `scripts`

Implements raw ingestion and staging-load workflows. This is the current operational backend for getting data into the system.

### `supabase/migrations`

Owns the relational schema. Despite the directory name, the code uses plain Postgres patterns and `psql`, not Supabase client SDKs.

### `dbt`

Owns normalization and data-quality logic. This is the clearest source of truth for study/site standardization today.

### `docs`

Contains module-based design notes. Useful for roadmap intent, but several docs are behind the current implementation.

## Feature Inventory

## 1. App Shell

Implemented in:

- `apps/web/app/layout.tsx`
- `apps/web/app/globals.css`
- `apps/web/app/page.tsx`

Current behavior:

- Global shell with top navigation
- Overview landing page
- Branded dashboard-like visual layer
- Home page displays data-quality counts and links into app surfaces

Assessment:

- Good enough for internal demo use
- Not yet a true product shell: no auth state, no workspace selection, no breadcrumbs, no pagination, no filters

## 2. Study Overview

Implemented in:

- `apps/web/app/studies/page.tsx`
- `apps/web/lib/study-service.ts`
- `apps/web/lib/study-queries.ts`

Current behavior:

- Displays studies from the `studies` mart
- Computes site and country counts by joining `study_sites`
- Links to detail pages
- Falls back to mock study data when database is absent

Product value:

- First real study-facing surface
- Proves normalized marts can drive UI

Limitations:

- No search, sort controls, filters, pagination, sponsor drilldowns, or cohorting
- No portfolio-level KPI framing

## 3. Study Detail

Implemented in:

- `apps/web/app/studies/[sourceStudyId]/page.tsx`
- `apps/web/lib/study-service.ts`
- `apps/web/lib/study-queries.ts`

Current behavior:

- Displays study header, state, sponsor, and site footprint
- Shows normalized site list
- Links to workspace, forecast, and scenarios

Product value:

- Establishes study detail as the anchor object for the rest of the workflow

Limitations:

- No tabs, no country aggregation, no protocol summary, no historical changes, no linked quality issues

## 4. Study Workspace

Implemented in:

- `apps/web/app/studies/[sourceStudyId]/workspace/page.tsx`
- `apps/web/app/studies/[sourceStudyId]/workspace/actions.ts`
- `apps/web/lib/workspace-service.ts`
- `apps/web/lib/workspace-queries.ts`
- `apps/web/lib/workspace.ts`

Current behavior:

- Shows or generates a baseline assumptions set
- Captures:
  - scenario name
  - site and country counts
  - recruitment months
  - startup days
  - IRB days
  - contract days
  - site activation days
  - screen-fail rate
  - dropout rate
  - monthly enrollment target
  - target countries
  - notes
- Saves assumptions through a Next.js server action
- Revalidates study, workspace, and forecast routes after save

Product value:

- This is the product’s core planning surface
- It converts normalized study data into editable operational assumptions

Limitations:

- No client-side validation or save status UX
- No explicit scenario versioning model beyond append-only inserts
- In mock mode, save appears to work but does not persist

## 5. Recruitment Forecast

Implemented in:

- `apps/web/app/studies/[sourceStudyId]/forecast/page.tsx`
- `apps/web/lib/forecast.ts`
- `apps/web/lib/forecast-service.ts`

Current behavior:

- Builds best/base/worst scenario forecasts
- Uses decomposed startup lag from IRB, contract, and activation days
- Uses country weights derived from observed site distribution
- Generates monthly accrual curves up to 36 months
- Produces completion labels and projected totals

Product value:

- Creates the first explainable forecasting layer without requiring ML
- Easy to explain to PMs and users because formulas are transparent

Limitations:

- No benchmark matching
- No parameter sensitivity tooling
- No visual charts
- No calibration against actual trial accrual histories
- Country weights come from site counts only, not productivity or population logic

## 6. Scenario Library and Comparison

Implemented in:

- `apps/web/app/studies/[sourceStudyId]/scenarios/page.tsx`
- `apps/web/app/studies/[sourceStudyId]/scenarios/compare/page.tsx`
- `apps/web/lib/scenario-service.ts`
- `apps/web/lib/scenario-queries.ts`

Current behavior:

- Lists saved workspace assumption rows as scenarios
- Fetches scenarios by `scenario_name`
- Compares two named scenarios using the same forecast engine

Product value:

- Moves the product from “single assumption form” toward scenario planning

Limitations:

- No create-from-existing flow
- No explicit baseline vs candidate semantics
- No delete/archive flow
- Comparison depends on exact scenario names and defaults to `Baseline` and `Revised`, which may not exist

## 7. Data Quality Monitor

Implemented in:

- `apps/web/app/data-quality/page.tsx`
- `apps/web/lib/data-quality-service.ts`
- `apps/web/lib/data-quality-queries.ts`
- `dbt/models/marts/data_quality/*`

Current behavior:

- Lists summary counts by source, entity, severity, and issue code
- Shows recent findings
- Reads from dbt quality marts when configured
- Falls back to typed mock issues otherwise

Current rule coverage:

- missing study identifier
- unknown study status mapping
- unknown site status mapping
- unmapped country
- suspicious date ordering
- duplicate sites

Product value:

- Strongest current differentiator besides the workspace
- Makes data normalization visible instead of hidden plumbing

Limitations:

- No workflow to resolve, suppress, assign, or annotate issues
- No linkage back to raw payload or canonical row editing

## API Inventory

All APIs are implemented as App Router route handlers in `apps/web/app/api`.

### Data quality endpoints

- `GET /api/data-quality/issues`
- `GET /api/data-quality/summary`

### Study endpoints

- `GET /api/studies`
- `GET /api/studies/[sourceStudyId]`
- `GET /api/studies/[sourceStudyId]/workspace`
- `GET /api/studies/[sourceStudyId]/forecast`
- `GET /api/studies/[sourceStudyId]/scenarios`
- `GET /api/studies/[sourceStudyId]/scenarios/compare?left=...&right=...`

API characteristics:

- Read-only except workspace save, which is done through a server action rather than a public POST endpoint
- Responses use a consistent shape:
  - `data`
  - `meta.source`
  - `meta.dataset`
- 404 handling is present for missing study/scenario resources

Gaps:

- No write APIs
- No authentication or authorization
- No schema validation layer
- No versioning strategy

## Function and Module Documentation

## Web app support modules

### `apps/web/lib/db.ts`

Purpose:

- Centralizes Postgres pool creation and query execution

Functions:

- `isDatabaseConfigured()`
  - Returns true when `DATABASE_URL` exists
- `getPool()`
  - Creates or reuses a singleton `pg.Pool`
  - Throws if `DATABASE_URL` is absent
- `query(text, values)`
  - Executes SQL through the shared pool

Notes:

- Minimal and clean
- No retry logic, tracing, metrics, or transaction helper

### `apps/web/lib/studies.ts`

Purpose:

- Defines the study domain types and mock study data

Exports:

- `StudyStatus`
- `StudyOverview`
- `StudySite`
- `StudyDetail`
- `mockStudyOverview`
- `mockStudySites`

### `apps/web/lib/study-queries.ts`

Purpose:

- SQL readers for study overview and study detail

Functions:

- `toStudyOverview(row)`
  - Maps SQL rows into typed `StudyOverview`
- `toStudySite(row)`
  - Maps SQL rows into typed `StudySite`
- `fetchStudyOverview()`
  - Queries the `studies` mart and aggregates site/country counts
- `fetchStudyDetail(sourceStudyId)`
  - Loads overview data, finds one study, then loads its sites

Notes:

- `fetchStudyDetail` currently loads the full overview list before filtering one study; acceptable for demo scale, poor for scale-up

### `apps/web/lib/study-service.ts`

Purpose:

- Service layer wrapping live database reads with mock fallback

Functions:

- `getStudySnapshot()`
  - Returns study list and source indicator
- `getStudyDetailSnapshot(sourceStudyId)`
  - Returns detail with source indicator or `null`

### `apps/web/lib/data-quality.ts`

Purpose:

- Defines typed data-quality contracts and mock issue records

Exports:

- `IssueSeverity`
- `NormalizationIssue`
- `IssueSummary`
- `mockIssues`
- `mockSummary`
- `getIssueCounts(summary)`

### `apps/web/lib/data-quality-queries.ts`

Purpose:

- Reads dbt quality marts for issue detail and summary

Functions:

- `toIssue(row)`
- `toSummary(row)`
- `fetchNormalizationIssues()`
- `fetchIssueSummary()`

### `apps/web/lib/data-quality-service.ts`

Purpose:

- Aggregates issue and summary reads and returns a source-tagged snapshot

Functions:

- `getDataQualitySnapshot()`

### `apps/web/lib/workspace.ts`

Purpose:

- Defines workspace assumption shape and generates baseline defaults

Exports:

- `StudyWorkspaceAssumption`
- `defaultWorkspaceAssumption(sourceStudyId, targetCountries)`

### `apps/web/lib/workspace-queries.ts`

Purpose:

- Reads and inserts study workspace assumptions in Postgres

Functions:

- `toWorkspace(row)`
- `fetchLatestWorkspaceAssumption(sourceStudyId)`
  - Reads the most recent assumptions row for a study
- `insertWorkspaceAssumption(input)`
  - Inserts a new assumption row

Notes:

- This is append-only persistence
- There is no update-in-place behavior

### `apps/web/lib/workspace-service.ts`

Purpose:

- Combines study detail context with workspace persistence and fallback defaults

Functions:

- `getWorkspaceSnapshot(sourceStudyId)`
  - Returns latest persisted assumptions or generates defaults from site countries
- `saveWorkspaceAssumption(input)`
  - Writes to DB when configured, otherwise returns input unchanged

### `apps/web/lib/forecast.ts`

Purpose:

- Core deterministic forecast engine

Key types:

- `ForecastScenarioName`
- `ForecastPoint`
- `CountryForecast`
- `RecruitmentForecastScenario`
- `RecruitmentForecastSnapshot`

Functions:

- `round(value, precision)`
- `decomposedStartupDays(workspace)`
  - Sums IRB, contract, and activation days
- `scenarioMultiplier(scenario)`
  - Defines best/base/worst multipliers
- `getCountryWeights(sites)`
  - Derives allocation weights from site counts
- `buildCurve(enrollmentTarget, monthlyEnrollmentTarget, startupMonths)`
  - Produces month-by-month accrual points
- `completionMonth(curve, enrollmentTarget)`
  - Finds first month hitting target
- `buildRecruitmentForecast(study, sites, workspace)`
  - Produces the full forecast object

### `apps/web/lib/forecast-service.ts`

Purpose:

- Builds a forecast snapshot from study detail plus workspace data

Functions:

- `getRecruitmentForecastSnapshot(sourceStudyId)`

### `apps/web/lib/scenario-queries.ts`

Purpose:

- Reads scenario rows from `study_workspace_assumptions`

Functions:

- `toScenario(row)`
- `fetchStudyScenarios(sourceStudyId)`
- `fetchScenarioByName(sourceStudyId, scenarioName)`

### `apps/web/lib/scenario-service.ts`

Purpose:

- Builds scenario list and comparison snapshots

Functions:

- `getScenarioListSnapshot(sourceStudyId)`
- `getScenarioComparisonSnapshot(sourceStudyId, leftScenarioName, rightScenarioName)`

## Server action

### `apps/web/app/studies/[sourceStudyId]/workspace/actions.ts`

Purpose:

- Handles workspace form submission on the server

Functions:

- `parseNumber(value)`
  - Converts form values to nullable numbers
- `saveWorkspaceAction(sourceStudyId, formData)`
  - Parses form fields
  - Builds a workspace payload
  - Saves assumptions
  - Revalidates affected pages

## Ingestion and loader scripts

### `scripts/ingest/clinicaltrials_gov_fetch.py`

Purpose:

- Pulls raw studies from ClinicalTrials.gov v2 API
- Writes immutable raw JSON and metadata sidecar files

Functions:

- `build_url(query, nct_id, page_size)`
- `fetch_json(url)`
- `sha256_hex(payload)`
- `write_payload(payload, stem)`
  - Writes JSON plus `.meta.json`
  - Computes payload hash and schema preview
- `parse_args()`
- `slugify(value)`
- `main()`

Strengths:

- No third-party dependencies
- Strong raw-lineage orientation

Gaps:

- No pagination loop
- No retries/backoff
- No job status updates into ingestion tables directly

### `scripts/ingest/load_raw_metadata.py`

Purpose:

- Loads metadata sidecars into ingestion tracking tables

Functions:

- `parse_args()`
- `sql_literal(value)`
- `json_literal(value)`
- `find_meta_files(meta_root, explicit)`
- `validate_metadata(path, payload)`
- `build_statement(meta, created_by)`
  - Builds SQL that creates or reuses ingestion jobs and upserts raw source records
- `execute_sql(dsn, sql_text)`
- `main()`

Strengths:

- Supports dry-run mode
- Validates required keys and storage path existence
- Upserts raw source registration cleanly

Gaps:

- SQL string construction instead of parameterized DB access
- No unit tests

### `scripts/clean/parse_ctgov_to_staging.py`

Purpose:

- Parses raw ClinicalTrials.gov JSON into staging CSVs

Functions:

- `parse_args()`
- `nested_get(payload, path, default)`
- `join_list(values)`
- `as_int(value)`
- `parse_study(study, source_path)`
  - Extracts study row and related location rows
- `discover_payloads(input_dir)`
- `load_studies(payload)`
- `write_csv(path, rows, fieldnames)`
- `main()`

Strengths:

- Clear transformation boundary from raw JSON to structured flat files

Gaps:

- Only one source parser
- Limited error handling for malformed payloads

### `scripts/clean/load_ctgov_staging_to_postgres.py`

Purpose:

- Loads parsed staging CSVs into Postgres staging tables using `psql`

Functions:

- `parse_args()`
- `build_sql(studies_csv, locations_csv)`
  - Creates temp tables
  - copies CSVs
  - upserts study staging rows
  - reloads location staging rows
- `execute_sql(dsn, sql_text)`
- `main()`

Strengths:

- Simple operational path
- Idempotent behavior for study rows

Gaps:

- No partial-batch reporting
- Location load strategy is delete-and-reinsert by `source_path`

### `scripts/dev/run_migrations.sh`

Purpose:

- Applies all SQL migrations with `psql`

Behavior:

- Requires `DATABASE_URL`
- Executes every file in `supabase/migrations/*.sql` in lexical order

### `scripts/dev/run_dbt.sh`

Purpose:

- Runs `dbt seed`, `dbt run`, and `dbt test`

Behavior:

- Validates presence of dbt and profiles config

## Data Model and SQL Contracts

## Ingestion schema

Defined in `supabase/migrations/0001_ingestion_schema.sql`.

Key objects:

- `clinspace.ingestion_source_type`
- `clinspace.ingestion_job_status`
- `clinspace.ingestion_jobs`
- `clinspace.raw_sources`
- shared `clinspace.set_updated_at()` trigger function

Business meaning:

- `ingestion_jobs` represents a run or load event
- `raw_sources` represents an immutable source artifact registered in the system

Assessment:

- Good foundational lineage model for an MVP
- Still source-artifact oriented, not yet workflow oriented

## Staging schema

Defined in `supabase/migrations/0002_ctgov_staging.sql`.

Key objects:

- `clinspace.stg_ctgov_studies`
- `clinspace.stg_ctgov_locations`

Assessment:

- Appropriate raw-shaped landing zone
- Limited to one source family

## Canonical operational schema

Defined in `supabase/migrations/0003_canonical_core.sql`.

Key objects:

- `clinspace.studies`
- `clinspace.study_sites`
- `clinspace.normalization_issues`

Important note:

- The web app primarily reads dbt marts, not these operational canonical tables
- These tables exist as a future-facing canonical schema, but the current pipeline does not write into `clinspace.studies` or `clinspace.study_sites`

This is a key architectural distinction:

- dbt marts are the active serving layer
- canonical tables are present in schema design but not yet operationally central

## Workspace assumptions schema

Defined in:

- `supabase/migrations/0004_study_workspace.sql`
- `supabase/migrations/0005_workspace_forecast.sql`

Key object:

- `clinspace.study_workspace_assumptions`

Role:

- Current writeable planning layer for the app
- Stores scenario-like study planning assumptions

## dbt Model Inventory

## Seeds

- `country_reference`
  - country names to codes
- `status_reference`
  - source-specific raw status to standardized status mapping

## Staging models

### `stg_ctgov_studies`

Responsibilities:

- trim and normalize study text fields
- map study statuses to standardized statuses
- normalize study type and phase
- cast date strings to `date`

### `stg_ctgov_locations`

Responsibilities:

- trim and normalize location fields
- map site statuses
- map country names to country codes

## Intermediate models

### `int_studies`

Responsibilities:

- establish canonical study shape
- standardize source-system tagging
- calculate `protocol_complexity_score`

### `int_study_sites`

Responsibilities:

- join location data to normalized studies
- produce study-site rows for serving

## Mart models

### Core marts

- `studies`
- `study_sites`

Role:

- current serving layer for the web app

### Data-quality marts

- `normalization_issues`
- `issue_summary`

Role:

- current serving layer for the data-quality UI and APIs

## Tech Debt Assessment

## Product-documentation debt

- Root and module docs understate the amount of implemented functionality.
- `apps/web/README.md` still describes the app as an early “first slice.”
- Some UI copy says pages are mock-backed even though live database paths exist.

Impact:

- Product planning can become skewed toward rebuilding what already exists
- Stakeholders may underestimate current capability

## Architecture debt

- `apps/api` exists but is unused
- Product logic is split across scripts, SQL, dbt, and app code without a single service boundary
- Canonical Postgres tables exist alongside dbt marts, but the app mostly reads marts

Impact:

- Ownership boundaries are unclear
- Harder future migration to a separate API or orchestration layer

## Environment and configuration debt

- Default app query schema is `clinspace_marts`, but dbt config materializes marts under schema `marts`
- This mismatch is already called out manually in local setup docs

Impact:

- Easy local setup failure
- Indicates environment contracts are not yet normalized

## Persistence-model debt

- Workspace assumptions are append-only inserts
- No explicit scenario lifecycle model
- No update/delete semantics
- No separation between “latest edit,” “saved scenario,” and “baseline scenario”

Impact:

- Scenario UX will become inconsistent quickly
- Hard to build audit, rollback, or collaboration features cleanly

## Validation and reliability debt

- No frontend form validation layer
- No API validation layer
- No automated tests for Python scripts or app business logic
- dbt tests exist, but only for data model constraints

Impact:

- High regression risk as scope expands

## Observability debt

- Logging is limited to `console.error` and shell output
- No job monitoring, structured logs, tracing, metrics, or alerting

Impact:

- Harder to operate real ingestion or investigate failures

## Repo hygiene debt

- The workspace contains local artifacts such as `.env`, `.env.local`, `.local/postgres`, `node_modules`, `dbt/target`, and staging outputs
- `.gitignore` excludes these, but they are still present in the workspace snapshot

Impact:

- Workspace review noise
- Harder onboarding
- Higher chance of environment-specific drift

## UX debt

- Table-heavy UI with no charts or interaction depth
- No explicit loading, empty, success, or error states beyond basic route-level behavior
- No filter/sort/search controls on major screens

Impact:

- Fine for engineering demo
- Not yet credible as an analyst workflow surface

## Security and governance debt

- No authentication
- No authorization
- No audit trail for workspace edits beyond timestamped rows
- No PII or secrets management beyond local env files

Impact:

- Not production-eligible

## Recommended Roadmap

## Phase A: harden the current vertical slice

Priority:

- Align dbt/app schema configuration so live reads work without manual edits
- Decide whether marts or canonical tables are the true serving layer
- Fix mock/live copy so the UI reflects actual runtime behavior
- Add basic tests:
  - forecast logic unit tests
  - query/service smoke tests
  - Python script happy-path tests
- Improve workspace persistence semantics

Expected outcome:

- A reliable end-to-end demo that new contributors can run predictably

## Phase B: formalize scenario planning

Priority:

- Separate workspace drafts from saved scenarios
- Add scenario create, clone, rename, archive, and baseline designation
- Add comparison selection UI instead of hard-coded query string defaults
- Add save confirmation and validation

Expected outcome:

- A real planning workflow instead of a form plus table views

## Phase C: improve analyst usability

Priority:

- Add filtering, sorting, and search on studies and quality issues
- Add charting for accrual curves and scenario deltas
- Link quality issues to impacted studies and sites
- Add exportable CSV/JSON reports

Expected outcome:

- Product becomes legible to non-engineering stakeholders

## Phase D: expand data platform depth

Priority:

- Add second source path such as AACT or synthetic ops inputs
- Add benchmark/history tables to support more credible forecasting
- Introduce orchestration for ingestion and transformation runs
- Decide whether to keep direct SQL in app or move to a dedicated API/service layer

Expected outcome:

- Product shifts from demo platform to extensible feasibility system

## Upgrade Recommendations

## Engineering upgrades

- Introduce schema validation with `zod` or equivalent for forms and APIs
- Add a test runner for app logic and forecast engine
- Add linting/formatting that matches Next.js 15 expectations
- Add a small repository task runner or Makefile for setup and common flows

## Product upgrades

- Add saved views and drilldowns for quality issues
- Add scenario metadata such as owner, baseline flag, and rationale
- Add a true portfolio page instead of only study-level surfaces
- Add visual charts for forecast and comparison

## Platform upgrades

- Add orchestration for fetch, parse, load, and dbt runs
- Add ingestion job run statuses that reflect the full pipeline, not just metadata registration
- Add materialized serving strategy or caching as dataset size grows

## Suggested Decisions for PM and Engineering Lead

1. Is ClinSpace primarily a dbt-served analytical app, or should canonical operational tables become the long-term serving layer?
2. Should scenario planning be treated as append-only history, mutable latest state, or both?
3. Is the next milestone credibility of the current demo, or expansion into more sources and richer forecasting?
4. Should `apps/api` be removed, kept as placeholder, or activated as a real backend boundary?

## Bottom-Line Assessment

ClinSpace is in a better state than the top-level docs suggest. It already has a credible end-to-end feasibility planning slice. The biggest opportunity is to convert this from “promising architecture plus several working surfaces” into a dependable product core. The right near-term strategy is not adding broad new modules; it is tightening the contracts between ingestion, dbt, persistence, and the app so the current workflow becomes stable, explainable, and extensible.
