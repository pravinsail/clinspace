{{ config(materialized='table') }}

select
    source_system,
    source_study_id,
    nct_id,
    brief_title,
    official_title,
    study_type,
    phase_standardized,
    status_standardized,
    sponsor_name,
    sponsor_class,
    enrollment_target,
    enrollment_target_type,
    primary_completion_date,
    first_posted_date,
    last_update_posted_date,
    condition_names,
    keyword_names,
    protocol_complexity_score,
    raw_source_id
from {{ ref('int_studies') }}
