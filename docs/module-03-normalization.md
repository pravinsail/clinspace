# Module 03: Data Mapping and Normalization

## Purpose

Convert source-shaped staging records into a canonical feasibility model that is stable enough for analytics and scenario planning.

## Initial Canonical Entities

- `studies`
- `study_sites`
- `normalization_issues`

These are the first entities because they unlock:

- portfolio views
- study detail pages
- country and site analysis
- data quality checks on status, phase, and geography

## Current Implementation

### Postgres Canonical Tables

Defined in:

- `supabase/migrations/0003_canonical_core.sql`

Tables:

- `clinspace.studies`
- `clinspace.study_sites`
- `clinspace.normalization_issues`

### dbt Model Layers

Defined in:

- `dbt/models/staging/clinicaltrials/`
- `dbt/models/intermediate/`
- `dbt/models/marts/core/`

Current flow:

```text
clinspace.stg_ctgov_studies
  -> stg_ctgov_studies
  -> int_studies
  -> studies

clinspace.stg_ctgov_locations
  -> stg_ctgov_locations
  -> int_study_sites
  -> study_sites
```

## What Gets Normalized

### Study Status

First-pass mapping:

- recruiting-like statuses -> `active`
- completed -> `completed`
- suspended/terminated/withdrawn -> `stopped`
- everything else -> `unknown`

### Study Phase

First-pass mapping:

- `PHASE1` -> `phase_1`
- `PHASE2` -> `phase_2`
- `PHASE3` -> `phase_3`
- `PHASE4` -> `phase_4`
- `EARLY_PHASE1` -> `early_phase_1`
- everything else -> `other`

### Country

Country code normalization currently covers a small seed set:

- Germany -> `DE`
- Spain -> `ES`
- France -> `FR`
- United States -> `US`
- United Kingdom -> `GB`

This is intentionally narrow for the first pass and should move to a fuller reference mapping next.

Both country and status normalization are now driven by dbt seed files rather than hardcoded SQL branches:

- `dbt/seeds/country_reference.csv`
- `dbt/seeds/status_reference.csv`

## Immediate Next Task

Add data quality models and issue-generation logic:

1. missing `nct_id`
2. unmapped countries
3. unknown statuses
4. duplicate sites within a study
5. invalid or suspicious dates
