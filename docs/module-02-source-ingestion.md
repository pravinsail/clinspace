# Module 02: Source Ingestion

## Purpose

Bring source data into the platform in a way that preserves lineage and supports repeatable parsing.

## Supported Source Types In MVP

- `clinicaltrials_gov_api`
- `aact_extract`
- `synthetic_ops_file`
- `internal_csv_upload`
- `internal_excel_upload`
- `internal_json_upload`

## Required Tables

### `ingestion_jobs`

Fields:

- `id`
- `source_type`
- `status`
- `started_at`
- `completed_at`
- `created_by`
- `source_uri`
- `row_count`
- `error_summary`

Allowed `status` values:

- `uploaded`
- `parsed`
- `failed`
- `loaded`

### `raw_sources`

Fields:

- `id`
- `ingestion_job_id`
- `source_name`
- `source_type`
- `content_type`
- `storage_path`
- `payload_hash`
- `record_count_estimate`
- `schema_preview`
- `loaded_at`

## API Contracts

### Upload Flow

1. create ingestion job
2. upload raw file or fetch remote payload
3. persist raw metadata
4. generate schema preview
5. confirm parse/load

### ClinicalTrials.gov Flow

1. submit query or study identifiers
2. fetch API payload
3. store raw JSON
4. create parse task for staging

## UI Requirements

- upload area for CSV/Excel/JSON
- source type selector
- ingestion history table
- status chips
- schema preview panel
- failed job detail panel

## First Implementation Notes

- start with CSV and ClinicalTrials.gov JSON only
- keep Excel support behind a parser interface
- preserve raw payloads even if parsing fails
- make schema preview lightweight and fast
