create table if not exists clinspace.studies (
  id uuid primary key default gen_random_uuid(),
  source_system text not null,
  source_study_id text not null,
  nct_id text,
  brief_title text,
  official_title text,
  study_type text,
  phase_standardized text,
  status_standardized text,
  sponsor_name text,
  sponsor_class text,
  enrollment_target integer,
  enrollment_target_type text,
  primary_completion_date date,
  first_posted_date date,
  last_update_posted_date date,
  condition_names text[] not null default '{}',
  keyword_names text[] not null default '{}',
  protocol_complexity_score numeric(6,2),
  raw_source_id uuid references clinspace.raw_sources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint studies_source_system_source_study_id_key
    unique (source_system, source_study_id),
  constraint studies_enrollment_target_nonnegative
    check (enrollment_target is null or enrollment_target >= 0)
);

create table if not exists clinspace.study_sites (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references clinspace.studies(id) on delete cascade,
  source_system text not null,
  source_study_id text not null,
  facility_name text,
  city text,
  state_region text,
  postal_code text,
  country_name text,
  country_code text,
  site_status text,
  latitude double precision,
  longitude double precision,
  startup_days integer,
  monthly_enrollment_velocity numeric(8,2),
  screen_fail_rate numeric(8,4),
  dropout_rate numeric(8,4),
  raw_source_id uuid references clinspace.raw_sources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_sites_startup_days_nonnegative
    check (startup_days is null or startup_days >= 0)
);

create table if not exists clinspace.normalization_issues (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  source_system text not null,
  source_record_id text not null,
  field_name text not null,
  issue_code text not null,
  issue_detail text,
  severity text not null default 'warning',
  detected_at timestamptz not null default now()
);

create index if not exists studies_nct_id_idx
  on clinspace.studies(nct_id);

create index if not exists study_sites_study_id_idx
  on clinspace.study_sites(study_id);

create index if not exists study_sites_country_code_idx
  on clinspace.study_sites(country_code);

create index if not exists normalization_issues_entity_idx
  on clinspace.normalization_issues(entity_type, source_system, source_record_id);

drop trigger if exists studies_set_updated_at on clinspace.studies;
create trigger studies_set_updated_at
before update on clinspace.studies
for each row
execute function clinspace.set_updated_at();

drop trigger if exists study_sites_set_updated_at on clinspace.study_sites;
create trigger study_sites_set_updated_at
before update on clinspace.study_sites
for each row
execute function clinspace.set_updated_at();
