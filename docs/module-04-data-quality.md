# Module 04: Data Quality

## Purpose

Turn normalization problems into queryable issue records so the platform can show data quality health instead of relying only on developer-facing tests.

## Implemented Rules

The first dbt quality mart now emits issues for:

1. missing `nct_id`
2. unknown study status mappings
3. unknown site status mappings
4. unmapped countries
5. suspicious study date ordering
6. duplicate sites within a study

## Current Models

- `dbt/models/marts/data_quality/normalization_issues.sql`
- `dbt/models/marts/data_quality/issue_summary.sql`

## Output Shape

`normalization_issues` exposes:

- `issue_id`
- `entity_type`
- `source_system`
- `source_record_id`
- `field_name`
- `issue_code`
- `issue_detail`
- `severity`
- `detected_at`

This is intentionally close to the `clinspace.normalization_issues` table shape so the app can later consume either the dbt mart or a persisted operational table with minimal translation.

## Immediate Next Task

Use these quality outputs in two places:

1. app/API endpoints for the data quality monitor
2. dbt-driven inserts or sync into `clinspace.normalization_issues`
