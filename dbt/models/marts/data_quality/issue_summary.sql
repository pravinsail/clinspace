{{ config(materialized='view') }}

select
    source_system,
    entity_type,
    severity,
    issue_code,
    count(*) as issue_count
from {{ ref('normalization_issues') }}
group by 1, 2, 3, 4
order by issue_count desc, source_system, entity_type, issue_code
