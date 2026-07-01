with studies as (
    select * from {{ ref('int_studies') }}
),

locations as (
    select * from {{ ref('stg_ctgov_locations') }}
)

select
    studies.raw_source_id,
    studies.source_system,
    studies.source_study_id,
    studies.nct_id,
    locations.facility_name,
    locations.city,
    locations.state_region,
    locations.postal_code,
    locations.country_name,
    locations.country_code,
    locations.site_status_standardized as site_status,
    locations.latitude,
    locations.longitude
from locations
join studies
    on studies.nct_id = locations.nct_id
