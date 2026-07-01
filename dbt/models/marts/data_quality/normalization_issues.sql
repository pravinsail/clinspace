{{ config(materialized='table') }}

with study_source as (
    select * from {{ ref('stg_ctgov_studies') }}
),

location_source as (
    select * from {{ ref('stg_ctgov_locations') }}
),

studies as (
    select * from {{ ref('int_studies') }}
),

study_sites as (
    select * from {{ ref('int_study_sites') }}
),

missing_nct_id as (
    select
        'study' as entity_type,
        'clinicaltrials_gov' as source_system,
        coalesce(source_path, 'unknown_source') as source_record_id,
        'nct_id' as field_name,
        'missing_identifier' as issue_code,
        'Study record is missing nct_id.' as issue_detail,
        'error' as severity
    from study_source
    where nct_id is null
),

unknown_study_status as (
    select
        'study' as entity_type,
        'clinicaltrials_gov' as source_system,
        nct_id as source_record_id,
        'overall_status' as field_name,
        'unknown_status_mapping' as issue_code,
        'Study status did not map to a standardized value.' as issue_detail,
        'warning' as severity
    from study_source
    where nct_id is not null
      and status_standardized = 'unknown'
),

unknown_site_status as (
    select
        'study_site' as entity_type,
        'clinicaltrials_gov' as source_system,
        concat_ws('|', nct_id, coalesce(facility_name, 'unknown_site')) as source_record_id,
        'location_status' as field_name,
        'unknown_status_mapping' as issue_code,
        'Site status did not map to a standardized value.' as issue_detail,
        'warning' as severity
    from location_source
    where nct_id is not null
      and site_status_standardized = 'unknown'
),

unmapped_country as (
    select
        'study_site' as entity_type,
        'clinicaltrials_gov' as source_system,
        concat_ws('|', nct_id, coalesce(facility_name, 'unknown_site')) as source_record_id,
        'country_code' as field_name,
        'unmapped_country' as issue_code,
        'Country name could not be mapped to a reference country code.' as issue_detail,
        'warning' as severity
    from location_source
    where nct_id is not null
      and country_name is not null
      and country_code is null
),

suspicious_dates as (
    select
        'study' as entity_type,
        source_system,
        source_study_id as source_record_id,
        'dates' as field_name,
        'suspicious_date_order' as issue_code,
        'Primary completion or last update date occurs before first posted date.' as issue_detail,
        'warning' as severity
    from studies
    where first_posted_date is not null
      and (
        (primary_completion_date is not null and primary_completion_date < first_posted_date)
        or (last_update_posted_date is not null and last_update_posted_date < first_posted_date)
      )
),

duplicate_sites as (
    select
        'study_site' as entity_type,
        source_system,
        source_study_id || '|' || coalesce(facility_name, 'unknown_site') || '|' || coalesce(city, 'unknown_city') || '|' || coalesce(country_name, 'unknown_country') as source_record_id,
        'facility_name' as field_name,
        'duplicate_site' as issue_code,
        'Multiple site rows share the same study, facility, city, and country.' as issue_detail,
        'warning' as severity
    from study_sites
    group by 1, 2, 3, 4, 5, 6
    having count(*) > 1
),

combined as (
    select * from missing_nct_id
    union all
    select * from unknown_study_status
    union all
    select * from unknown_site_status
    union all
    select * from unmapped_country
    union all
    select * from suspicious_dates
    union all
    select * from duplicate_sites
)

select
    md5(concat_ws('|', entity_type, source_system, source_record_id, field_name, issue_code)) as issue_id,
    entity_type,
    source_system,
    source_record_id,
    field_name,
    issue_code,
    issue_detail,
    severity,
    current_timestamp as detected_at
from combined
