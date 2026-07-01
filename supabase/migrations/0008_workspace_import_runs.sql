create table if not exists clinspace.study_workspace_import_runs (
  import_run_id uuid primary key default gen_random_uuid(),
  workspace_assumption_id uuid not null references clinspace.study_workspace_assumptions(id) on delete cascade,
  import_mode text not null,
  imported_attribute_count integer not null default 0,
  imported_check_count integer not null default 0,
  source_label text,
  created_at timestamptz not null default now(),
  constraint study_workspace_import_runs_mode_valid
    check (import_mode in ('append', 'replace'))
);

create index if not exists study_workspace_import_runs_workspace_idx
  on clinspace.study_workspace_import_runs(workspace_assumption_id, created_at desc);
