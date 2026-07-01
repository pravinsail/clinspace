create extension if not exists pgcrypto;

create schema if not exists clinspace;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'ingestion_source_type'
      and n.nspname = 'clinspace'
  ) then
    create type clinspace.ingestion_source_type as enum (
      'clinicaltrials_gov_api',
      'aact_extract',
      'synthetic_ops_file',
      'internal_csv_upload',
      'internal_excel_upload',
      'internal_json_upload'
    );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'ingestion_job_status'
      and n.nspname = 'clinspace'
  ) then
    create type clinspace.ingestion_job_status as enum (
      'uploaded',
      'parsed',
      'failed',
      'loaded'
    );
  end if;
end $$;

create table if not exists clinspace.ingestion_jobs (
  id uuid primary key default gen_random_uuid(),
  source_type clinspace.ingestion_source_type not null,
  status clinspace.ingestion_job_status not null default 'uploaded',
  source_uri text,
  source_name text not null,
  created_by text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  row_count integer,
  error_summary text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ingestion_jobs_row_count_nonnegative
    check (row_count is null or row_count >= 0),
  constraint ingestion_jobs_completed_after_start
    check (completed_at is null or completed_at >= started_at)
);

create table if not exists clinspace.raw_sources (
  id uuid primary key default gen_random_uuid(),
  ingestion_job_id uuid not null references clinspace.ingestion_jobs(id) on delete cascade,
  source_name text not null,
  source_type clinspace.ingestion_source_type not null,
  content_type text not null,
  storage_path text not null,
  payload_hash text,
  record_count_estimate integer,
  schema_preview jsonb not null default '{}'::jsonb,
  loaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint raw_sources_record_count_nonnegative
    check (record_count_estimate is null or record_count_estimate >= 0)
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint c
    join pg_namespace n on n.oid = c.connamespace
    where c.conname = 'raw_sources_storage_path_key'
      and n.nspname = 'clinspace'
  ) then
    alter table clinspace.raw_sources
      add constraint raw_sources_storage_path_key unique (storage_path);
  end if;
end $$;

create index if not exists ingestion_jobs_source_type_idx
  on clinspace.ingestion_jobs(source_type);

create index if not exists ingestion_jobs_status_idx
  on clinspace.ingestion_jobs(status);

create index if not exists raw_sources_ingestion_job_id_idx
  on clinspace.raw_sources(ingestion_job_id);

create index if not exists raw_sources_source_type_idx
  on clinspace.raw_sources(source_type);

create or replace function clinspace.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists ingestion_jobs_set_updated_at on clinspace.ingestion_jobs;
create trigger ingestion_jobs_set_updated_at
before update on clinspace.ingestion_jobs
for each row
execute function clinspace.set_updated_at();

drop trigger if exists raw_sources_set_updated_at on clinspace.raw_sources;
create trigger raw_sources_set_updated_at
before update on clinspace.raw_sources
for each row
execute function clinspace.set_updated_at();
