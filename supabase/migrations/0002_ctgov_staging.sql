create table if not exists clinspace.stg_ctgov_studies (
  raw_source_id uuid references clinspace.raw_sources(id) on delete set null,
  source_path text not null,
  nct_id text not null,
  brief_title text,
  acronym text,
  official_title text,
  overall_status text,
  study_type text,
  phase text,
  enrollment_count integer,
  enrollment_type text,
  sponsor_name text,
  sponsor_class text,
  condition_names text[] not null default '{}',
  keyword_names text[] not null default '{}',
  primary_completion_date text,
  study_first_posted_date text,
  last_update_posted_date text,
  location_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (source_path, nct_id)
);

create table if not exists clinspace.stg_ctgov_locations (
  raw_source_id uuid references clinspace.raw_sources(id) on delete set null,
  source_path text not null,
  nct_id text not null,
  facility_name text,
  city text,
  state text,
  zip_code text,
  country text,
  location_status text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stg_ctgov_studies_nct_id_idx
  on clinspace.stg_ctgov_studies(nct_id);

create index if not exists stg_ctgov_locations_nct_id_idx
  on clinspace.stg_ctgov_locations(nct_id);

drop trigger if exists stg_ctgov_studies_set_updated_at on clinspace.stg_ctgov_studies;
create trigger stg_ctgov_studies_set_updated_at
before update on clinspace.stg_ctgov_studies
for each row
execute function clinspace.set_updated_at();

drop trigger if exists stg_ctgov_locations_set_updated_at on clinspace.stg_ctgov_locations;
create trigger stg_ctgov_locations_set_updated_at
before update on clinspace.stg_ctgov_locations
for each row
execute function clinspace.set_updated_at();
