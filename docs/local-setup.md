# Local Setup

## Purpose

Make the current ClinSpace stack runnable against a local or remote Postgres instance.

## Prerequisites

- PostgreSQL reachable through `DATABASE_URL`
- `psql` installed
- `python3` installed
- `dbt-postgres` installed
- Node.js installed for the web app

## Environment

Copy the repo example and set real values:

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
```

Minimum required variables:

- `DATABASE_URL`
- `PGHOST`
- `PGPORT`
- `PGUSER`
- `PGPASSWORD`
- `PGDATABASE`

## dbt Profile

Copy:

```bash
mkdir -p "$HOME/.dbt"
cp dbt/profiles.yml.example "$HOME/.dbt/profiles.yml"
```

The profile uses environment variables, so it will follow the same Postgres target as the scripts and web app.

## Run Order

### 1. Apply migrations

```bash
source .env
bash scripts/dev/run_migrations.sh
```

### 2. Register raw source metadata

Dry run:

```bash
source .env
python3 scripts/ingest/load_raw_metadata.py --dry-run
```

Real load:

```bash
source .env
python3 scripts/ingest/load_raw_metadata.py
```

### 3. Parse ClinicalTrials.gov payloads

```bash
python3 scripts/clean/parse_ctgov_to_staging.py
```

### 4. Load staging CSVs into Postgres

```bash
source .env
python3 scripts/clean/load_ctgov_staging_to_postgres.py
```

### 5. Run dbt

```bash
source .env
bash scripts/dev/run_dbt.sh
```

This should materialize:

- reference seeds
- staging models
- intermediate models
- core marts
- data quality marts

## App Wiring

The web app reads from Postgres when `apps/web/.env.local` contains a valid `DATABASE_URL`. Otherwise it falls back to mock data.

Start the app after dependencies are installed:

```bash
cd apps/web
npm install
npm run dev
```

## Expected First Live Objects

Depending on your dbt schema configuration, expect live objects for:

- `normalization_issues`
- `issue_summary`
- `studies`
- `study_sites`

If dbt materializes them under schema-qualified names such as `marts.normalization_issues`, update the SQL in `apps/web/lib/data-quality-queries.ts` accordingly.
