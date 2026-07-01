# Architecture

## Current System Goal

ClinSpace currently operates as a clinical trial feasibility workspace that combines:

1. public registry ingestion
2. normalization and data-quality transformation
3. study planning assumptions
4. deterministic recruitment forecasting
5. scenario comparison
6. feasibility review and handoff workflows

## Current Runtime Shape

The repo runs as a layered but still compact system.

### Active runtime layers

1. source ingestion scripts
2. Postgres schemas and tables
3. dbt transformations and marts
4. Next.js application routes, APIs, and server actions

### Actual serving pattern today

- study and data-quality screens read dbt marts
- workspace and feasibility flows read operational `clinspace` tables
- writes happen directly from the web app through SQL-backed server code
- `apps/api` is not an active service; it remains a placeholder

This is the most important current architectural fact: the web app is both the presentation layer and the active application/service layer.

## Architectural Principles

- keep raw payloads preserved for lineage and replay
- keep public, synthetic, and derived feasibility logic conceptually separate
- keep forecast logic explainable and deterministic
- prefer direct and inspectable SQL/data flows over opaque orchestration
- harden the existing vertical slice before broadening scope

## Current Logical Layers

### 1. Source layer

Currently implemented:

- ClinicalTrials.gov raw payload ingestion
- raw payload file storage
- raw metadata sidecars
- ingestion registration into tracking tables

Present in repo but not yet a primary runtime path:

- AACT raw storage directory
- synthetic/raw data directories

### 2. Load and normalization layer

Currently implemented:

- parse raw ClinicalTrials.gov payloads into staging CSVs
- load staging CSVs into Postgres staging tables
- standardize statuses, phases, dates, and countries through dbt
- produce normalized study and site marts
- produce normalization issue marts

Primary implementation components:

- `scripts/ingest`
- `scripts/clean`
- `supabase/migrations`
- `dbt/models`

### 3. Operational data layer

Currently implemented operational schemas include:

- ingestion tables
- staging tables
- canonical core tables
- workspace assumptions tables
- feasibility workspace tables

Important distinction:

- canonical tables exist
- dbt marts are still the main serving layer for study and quality reads
- feasibility flows use dedicated operational tables directly

That split is functional today, but still an architectural debt item because the long-term serving contract is not fully settled.

### 4. Application layer

Currently implemented in `apps/web`:

- page routes
- route handlers
- server actions
- query/service layers
- forecast engine
- scenario logic
- feasibility scoring and aggregation logic

This layer currently owns both:

- user-facing rendering
- application-side orchestration and mutations

### 5. Presentation layer

Currently implemented screens:

- overview
- studies
- study detail
- workspace
- forecast
- scenarios
- scenario comparison
- data quality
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

## Current Data Flow

```text
ClinicalTrials.gov payloads
  -> raw files + metadata sidecars
  -> ingestion registration
  -> staging CSVs
  -> Postgres staging tables
  -> dbt standardization and marts
  -> Next.js study and data-quality surfaces

Workspace inputs
  -> workspace assumption tables
  -> deterministic forecast generation
  -> scenario list and comparison surfaces

Feasibility inputs and updates
  -> feasibility operational tables
  -> feasibility snapshot/service layer
  -> feasibility workspace pages and APIs
```

## Current Technical Stack

- web application: Next.js 15, React 18, TypeScript
- application-side database access: `pg`
- database: PostgreSQL
- transformations: dbt Postgres
- ingestion and loaders: Python 3 standard library scripts
- operational automation: Bash + `psql`

## Known Architectural Gaps

- serving-layer ownership is split between dbt marts and operational tables
- `DBT_MART_SCHEMA` defaults do not currently match dbt's configured `marts` schema
- no standalone service boundary exists outside the web app
- no auth, provenance, or role-aware mutation controls exist yet
- no meaningful app-level automated test layer exists yet

## Non-Goals For The Current Stage

- black-box predictive ML
- heavy enterprise workflow orchestration
- full CDISC/SDTM or OMOP implementation
- proprietary-grade benchmark intelligence
- full multi-service decomposition before the current slice is hardened
