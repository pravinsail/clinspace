with studies as (
    select * from {{ ref('stg_ctgov_studies') }}
)

select
    raw_source_id,
    'clinicaltrials_gov' as source_system,
    nct_id as source_study_id,
    nct_id,
    brief_title,
    official_title,
    study_type_standardized as study_type,
    phase_standardized,
    status_standardized,
    sponsor_name,
    sponsor_class,
    enrollment_count as enrollment_target,
    enrollment_type_standardized as enrollment_target_type,
    primary_completion_date,
    study_first_posted_date as first_posted_date,
    last_update_posted_date,
    condition_names,
    keyword_names,
    (
        case when cardinality(condition_names) > 1 then 2 else 0 end +
        case when cardinality(keyword_names) > 2 then 1 else 0 end +
        case when phase_standardized in ('phase_3', 'phase_4') then 2 else 1 end +
        case when coalesce(enrollment_count, 0) >= 250 then 3
             when coalesce(enrollment_count, 0) >= 100 then 2
             when coalesce(enrollment_count, 0) > 0 then 1
             else 0
        end
    )::numeric(6,2) as protocol_complexity_score
from studies
