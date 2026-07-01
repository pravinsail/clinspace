# Module 02 Build Notes

## What Exists Now

- SQL migration for `clinspace.ingestion_jobs` and `clinspace.raw_sources`
- staging-table migration for parsed ClinicalTrials.gov extracts
- helper SQL queries for inspecting ingestion state
- starter ClinicalTrials.gov raw fetch script
- metadata loader script for inserting sidecars into Postgres
- ClinicalTrials.gov raw-to-staging parser
- staging CSV loader for inserting parsed ClinicalTrials.gov rows into Postgres
- sample synthetic ops source file and metadata sidecar
- sample ClinicalTrials.gov raw payload and metadata sidecar

## Current Contract

Every source should produce two artifacts:

1. raw payload file
2. metadata sidecar with source type, storage path, record estimate, and schema preview

This keeps the ingestion pipeline simple before the API and UI are implemented.

## Current Loader Flow

1. discover `*.meta.json` files
2. validate required keys and referenced raw file paths
3. insert or reuse `ingestion_jobs`
4. upsert `raw_sources` by `storage_path`
5. mark associated jobs as `loaded`

## Example Fetch Command

```bash
python3 scripts/ingest/clinicaltrials_gov_fetch.py --query "glioblastoma phase 2" --page-size 10
python3 scripts/ingest/load_raw_metadata.py --dry-run
python3 scripts/clean/parse_ctgov_to_staging.py
python3 scripts/clean/load_ctgov_staging_to_postgres.py --dry-run
```

## Design Notes

- Raw storage is file-based for now to keep local development simple.
- Supabase storage can replace local paths later without changing the table design.
- Schema preview is JSONB so CSV, Excel, and API payloads can share one contract.
- The loader uses `psql` instead of a Python database dependency to keep the bootstrap lightweight.
- The staging loader uses `\copy` into temporary tables, then upserts into `clinspace.stg_ctgov_studies`.
- Location rows are reloaded per `source_path` to keep the first pass simple and deterministic.
