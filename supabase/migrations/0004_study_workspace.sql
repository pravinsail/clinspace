create table if not exists clinspace.study_workspace_assumptions (
  id uuid primary key default gen_random_uuid(),
  source_system text not null,
  source_study_id text not null,
  scenario_name text not null default 'Baseline',
  planned_site_count integer,
  planned_country_count integer,
  target_countries text[] not null default '{}',
  recruitment_months integer,
  startup_days integer,
  screen_fail_rate numeric(8,4),
  dropout_rate numeric(8,4),
  monthly_enrollment_target numeric(10,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_workspace_assumptions_site_count_nonnegative
    check (planned_site_count is null or planned_site_count >= 0),
  constraint study_workspace_assumptions_country_count_nonnegative
    check (planned_country_count is null or planned_country_count >= 0),
  constraint study_workspace_assumptions_recruitment_months_nonnegative
    check (recruitment_months is null or recruitment_months >= 0),
  constraint study_workspace_assumptions_startup_days_nonnegative
    check (startup_days is null or startup_days >= 0),
  constraint study_workspace_assumptions_screen_fail_rate_valid
    check (screen_fail_rate is null or (screen_fail_rate >= 0 and screen_fail_rate <= 1)),
  constraint study_workspace_assumptions_dropout_rate_valid
    check (dropout_rate is null or (dropout_rate >= 0 and dropout_rate <= 1))
);

create index if not exists study_workspace_assumptions_source_idx
  on clinspace.study_workspace_assumptions(source_system, source_study_id, updated_at desc);

drop trigger if exists study_workspace_assumptions_set_updated_at on clinspace.study_workspace_assumptions;
create trigger study_workspace_assumptions_set_updated_at
before update on clinspace.study_workspace_assumptions
for each row
execute function clinspace.set_updated_at();
