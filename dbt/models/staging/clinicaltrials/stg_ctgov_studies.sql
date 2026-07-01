with source as (
    select * from {{ source('clinspace', 'stg_ctgov_studies') }}
),

status_reference as (
    select * from {{ ref('status_reference') }}
)

select
    raw_source_id,
    source_path,
    nct_id,
    nullif(trim(brief_title), '') as brief_title,
    nullif(trim(acronym), '') as acronym,
    nullif(trim(official_title), '') as official_title,
    upper(nullif(trim(source.overall_status), '')) as overall_status_raw,
    coalesce(status_reference.status_standardized, 'unknown') as status_standardized,
    upper(nullif(trim(study_type), '')) as study_type_raw,
    lower(nullif(trim(study_type), '')) as study_type_standardized,
    upper(replace(nullif(trim(phase), ''), '|', '_')) as phase_raw,
    case
        when upper(coalesce(phase, '')) like '%PHASE4%' then 'phase_4'
        when upper(coalesce(phase, '')) like '%PHASE3%' then 'phase_3'
        when upper(coalesce(phase, '')) like '%PHASE2%' then 'phase_2'
        when upper(coalesce(phase, '')) like '%PHASE1%' then 'phase_1'
        when upper(coalesce(phase, '')) like '%EARLY_PHASE1%' then 'early_phase_1'
        else 'other'
    end as phase_standardized,
    enrollment_count,
    lower(nullif(trim(enrollment_type), '')) as enrollment_type_standardized,
    nullif(trim(sponsor_name), '') as sponsor_name,
    upper(nullif(trim(sponsor_class), '')) as sponsor_class,
    coalesce(condition_names, array[]::text[]) as condition_names,
    coalesce(keyword_names, array[]::text[]) as keyword_names,
    nullif(primary_completion_date, '')::date as primary_completion_date,
    nullif(study_first_posted_date, '')::date as study_first_posted_date,
    nullif(last_update_posted_date, '')::date as last_update_posted_date,
    location_count
from source
left join status_reference
    on status_reference.source_system = 'clinicaltrials_gov'
   and status_reference.raw_status = upper(nullif(trim(source.overall_status), ''))
