-- Useful queries for early ingestion development.

select
  id,
  source_name,
  source_type,
  status,
  started_at,
  completed_at,
  row_count
from clinspace.ingestion_jobs
order by started_at desc;

select
  rs.id,
  rs.source_name,
  rs.source_type,
  rs.storage_path,
  rs.record_count_estimate,
  ij.status
from clinspace.raw_sources rs
join clinspace.ingestion_jobs ij
  on ij.id = rs.ingestion_job_id
order by rs.loaded_at desc;
