create table if not exists clinspace.study_workspace_custom_attributes (
  custom_attribute_id uuid primary key default gen_random_uuid(),
  workspace_assumption_id uuid not null references clinspace.study_workspace_assumptions(id) on delete cascade,
  attribute_kind text not null,
  attribute_name text not null,
  attribute_value text not null,
  value_type text not null default 'text',
  operator text,
  unit text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_workspace_custom_attributes_kind_valid
    check (attribute_kind in ('assumption', 'constraint')),
  constraint study_workspace_custom_attributes_value_type_valid
    check (value_type in ('text', 'number', 'boolean', 'date', 'enum'))
);

create table if not exists clinspace.study_workspace_custom_checks (
  custom_check_id uuid primary key default gen_random_uuid(),
  workspace_assumption_id uuid not null references clinspace.study_workspace_assumptions(id) on delete cascade,
  check_name text not null,
  check_scope text not null,
  requirement_level text not null default 'Required',
  status text not null default 'Not checked',
  rationale text,
  action_needed text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_workspace_custom_checks_scope_valid
    check (check_scope in ('Program', 'Protocol', 'Site')),
  constraint study_workspace_custom_checks_requirement_valid
    check (requirement_level in ('Required', 'Optional')),
  constraint study_workspace_custom_checks_status_valid
    check (status in ('Not checked', 'Partially checked', 'Checked', 'Needs external data', 'Needs CRO/service'))
);

create index if not exists study_workspace_custom_attributes_workspace_idx
  on clinspace.study_workspace_custom_attributes(workspace_assumption_id, attribute_kind);

create index if not exists study_workspace_custom_checks_workspace_idx
  on clinspace.study_workspace_custom_checks(workspace_assumption_id, check_scope);

drop trigger if exists study_workspace_custom_attributes_set_updated_at on clinspace.study_workspace_custom_attributes;
create trigger study_workspace_custom_attributes_set_updated_at
before update on clinspace.study_workspace_custom_attributes
for each row
execute function clinspace.set_updated_at();

drop trigger if exists study_workspace_custom_checks_set_updated_at on clinspace.study_workspace_custom_checks;
create trigger study_workspace_custom_checks_set_updated_at
before update on clinspace.study_workspace_custom_checks
for each row
execute function clinspace.set_updated_at();
