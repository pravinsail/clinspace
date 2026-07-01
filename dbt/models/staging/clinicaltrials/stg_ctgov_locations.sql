with source as (
    select * from {{ source('clinspace', 'stg_ctgov_locations') }}
),

status_reference as (
    select * from {{ ref('status_reference') }}
),

country_reference as (
    select * from {{ ref('country_reference') }}
)

select
    raw_source_id,
    source_path,
    nct_id,
    nullif(trim(facility_name), '') as facility_name,
    nullif(trim(city), '') as city,
    nullif(trim(state), '') as state_region,
    nullif(trim(zip_code), '') as postal_code,
    nullif(trim(country), '') as country_name,
    upper(nullif(trim(source.location_status), '')) as location_status_raw,
    coalesce(status_reference.status_standardized, 'unknown') as site_status_standardized,
    country_reference.country_code as country_code,
    latitude,
    longitude
from source
left join status_reference
    on status_reference.source_system = 'clinicaltrials_gov'
   and status_reference.raw_status = upper(nullif(trim(source.location_status), ''))
left join country_reference
    on upper(country_reference.country_name) = upper(nullif(trim(source.country), ''))
