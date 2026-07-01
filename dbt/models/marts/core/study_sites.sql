{{ config(materialized='table') }}

select
    source_system,
    source_study_id,
    nct_id,
    facility_name,
    city,
    state_region,
    postal_code,
    country_name,
    country_code,
    site_status,
    latitude,
    longitude,
    raw_source_id
from {{ ref('int_study_sites') }}
