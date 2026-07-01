# ClinSpace

A clinical trial feasibility workspace: ingest public ClinicalTrials.gov data, normalize it with dbt, and layer synthetic operational data on top to power deterministic recruitment forecasting and scenario comparison in a Next.js dashboard.

## Why this exists

Clinical trial feasibility (deciding which countries/sites can realistically hit enrollment targets, and how startup and screen-fail assumptions affect timelines) is normally done in spreadsheets, fed by expensive commercial benchmark data (Citeline, Merck ODeSA-style tooling) that most teams don't have access to. ClinSpace explores a different angle: what can be built from **public** registry data (ClinicalTrials.gov) plus a **synthetic** operational layer (site startup times, screen-fail/dropout assumptions) to reproduce the core feasibility workflow — normalize studies, capture planning assumptions, generate a deterministic forecast, and compare scenarios — without needing access to proprietary benchmark datasets or real patient/site data.

## Key features

Implemented and runnable today:

- **ClinicalTrials.gov ingestion** — a dependency-free Python script (`scripts/ingest/clinicaltrials_gov_fetch.py`) pulls studies from the public [ClinicalTrials.gov v2 API](https://clinicaltrials.gov/api/v2/studies), writes immutable raw JSON payloads plus content-hashed metadata sidecars
- **Staging + normalization pipeline** — raw payloads are parsed into staging CSVs, loaded into Postgres, then standardized (status, phase, date, country) through dbt staging/intermediate/marts layers
- **Data quality marts** — dbt models surface normalization issues and a dataset quality summary, rendered in a data-quality monitor page
- **Study workspace** — capture planning assumptions per study (enrollment target, country mix, site counts, screen-fail/dropout/startup assumptions), persisted to Postgres via Next.js server actions
- **Deterministic recruitment forecast** — best/base/worst enrollment projections and FPI/LPI estimates computed from workspace assumptions (no ML, fully explainable)
- **Scenario library and comparison** — save, list, and compare planning scenarios side by side
- **Feasibility workspace** — a multi-tab review surface (dashboard, program, sites, protocol, blockers, documents, governance, handoff, evidence) backed by dedicated operational tables
- **Live/Mock/Hybrid runtime modes** — the app renders a visible data-source badge and falls back to typed mock data automatically when `DATABASE_URL` isn't set, so the UI is browsable without a database

Not yet built (see [Project status](#project-status)):

- internal benchmark engine (similar-study matching, historical enrollment curves)
- authentication, authorization, or audit/provenance controls
- automated test suite for the web app
- `apps/api` is a placeholder — the Next.js app currently owns both presentation and application logic directly

## Architecture

```mermaid
flowchart LR
    subgraph Source["Public Source"]
        CTGOV["ClinicalTrials.gov v2 API"]
    end

    subgraph Ingest["Ingestion / Load (Python)"]
        FETCH["scripts/ingest/clinicaltrials_gov_fetch.py\n(raw JSON + metadata sidecars)"]
        REGISTER["scripts/ingest/load_raw_metadata.py\n(register raw sources)"]
        PARSE["scripts/clean/parse_ctgov_to_staging.py\n(raw -> staging CSV)"]
        LOAD["scripts/clean/load_ctgov_staging_to_postgres.py\n(staging CSV -> Postgres)"]
    end

    subgraph DB["PostgreSQL (local, via Supabase-style SQL migrations)"]
        RAW[("raw / ingestion tables")]
        STAGE[("staging tables")]
        CANON[("canonical core + workspace +\nfeasibility operational tables")]
    end

    subgraph DBT["dbt (Postgres adapter)"]
        STG["staging models"]
        INT["intermediate models"]
        MARTS["marts: core studies/sites,\ndata-quality issues"]
    end

    subgraph SYN["Synthetic operational data"]
        SEED["seeds: country/status reference\n+ synthetic site-startup samples"]
    end

    subgraph WEB["Next.js 15 app (apps/web)"]
        API["API routes + server actions\n(lib/*-service.ts, lib/*-queries.ts)"]
        PAGES["Pages: studies, study workspace,\nforecast, scenarios + comparison,\ndata-quality, feasibility workspace"]
    end

    CTGOV --> FETCH --> REGISTER --> RAW
    FETCH --> PARSE --> STAGE --> LOAD --> STAGE
    STAGE --> STG --> INT --> MARTS
    SEED --> STG
    MARTS --> API
    CANON --> API
    API --> PAGES
    PAGES -->|forecast + scenario writes| CANON
```

Notes on what's real vs. simplified in the diagram: raw ingestion, staging, dbt marts, and the operational Postgres tables (workspace/feasibility) all exist and are wired up as shown. `supabase/` in this repo is a folder of plain SQL migration files applied with `psql` against a local Postgres instance — it is not a hosted Supabase project or using the Supabase CLI/local stack. `apps/api` is an empty placeholder for a future standalone service; today the Next.js app performs both reads and writes directly against Postgres from server-side code.

## Tech stack

- **Frontend/app**: Next.js 15 (App Router), React 18, TypeScript
- **Database access**: `pg` (node-postgres), direct SQL from server components/route handlers/server actions
- **Database**: PostgreSQL, schema managed via hand-written SQL migrations (`supabase/migrations/`)
- **Transformation**: dbt (Postgres adapter) — staging / intermediate / marts layers, plus dbt seeds for reference data
- **Ingestion/loaders**: Python 3 standard library only (no third-party deps) — `urllib`, `csv`, `hashlib`
- **Automation**: Bash + `psql` for migrations, dbt CLI wrapper scripts

## Setup / running locally

Prerequisites: PostgreSQL + `psql`, Python 3, `dbt-postgres`, Node.js.

```bash
# 1. environment
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local

# 2. dbt profile
mkdir -p "$HOME/.dbt"
cp dbt/profiles.yml.example "$HOME/.dbt/profiles.yml"

# 3. apply schema migrations
source .env
bash scripts/dev/run_migrations.sh

# 4. register raw source metadata (dry run first)
python3 scripts/ingest/load_raw_metadata.py --dry-run
python3 scripts/ingest/load_raw_metadata.py

# 5. fetch a study from ClinicalTrials.gov (optional — sample raw payload already included)
python3 scripts/ingest/clinicaltrials_gov_fetch.py --nct-id NCT00000000

# 6. parse raw payloads into staging CSVs, then load into Postgres
python3 scripts/clean/parse_ctgov_to_staging.py
python3 scripts/clean/load_ctgov_staging_to_postgres.py

# 7. run dbt (seeds, staging, intermediate, marts)
bash scripts/dev/run_dbt.sh

# 8. start the web app
cd apps/web
npm install
npm run dev
```

If `DATABASE_URL` is not set in `apps/web/.env.local`, the app still runs and renders typed mock data instead of failing — useful for browsing the UI without standing up Postgres. More detail: `docs/local-setup.md`.

## Project status

This is a working proof-of-concept / early-stage vertical slice, not a production system. Ingestion, staging, dbt marts, the study/forecast/scenario pages, and the feasibility workspace are genuinely implemented and runnable end-to-end against a local Postgres instance — this isn't just page stubs. That said, be aware of the current limitations:

- no authentication, authorization, or audit/provenance layer
- no automated test suite for the web app
- forecasting is deterministic/rule-based, not benchmark-calibrated or ML-driven
- the internal benchmark engine (similar-study matching) described in early planning docs is not built
- `apps/api` is an unused placeholder directory
- data-quality marts schema and app defaults have some known drift (see `docs/architecture.md`)

See `docs/architecture.md`, `docs/mvp.md`, and `docs/roadmap.md` for a more detailed, self-critical breakdown of what's done vs. planned.

## Data

All data in this repo is either:

- **public**: fetched live from the [ClinicalTrials.gov v2 API](https://clinicaltrials.gov/api/v2/studies) (a sample raw payload is checked in under `data/raw/clinicaltrials/`), or
- **synthetic**: hand-authored sample operational data (e.g. `data/raw/synthetic/site_startup_sample.csv`) used to stand in for the private operational layer a real feasibility team would have

There is no real patient data, real site/investigator data, or any proprietary benchmark data anywhere in this repository.

## License

MIT — see [LICENSE](LICENSE).
