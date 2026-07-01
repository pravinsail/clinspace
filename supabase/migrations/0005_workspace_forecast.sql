alter table clinspace.study_workspace_assumptions
  add column if not exists irb_days integer,
  add column if not exists contract_days integer,
  add column if not exists site_activation_days integer;

alter table clinspace.study_workspace_assumptions
  add constraint study_workspace_assumptions_irb_days_nonnegative
    check (irb_days is null or irb_days >= 0) not valid;

alter table clinspace.study_workspace_assumptions
  validate constraint study_workspace_assumptions_irb_days_nonnegative;

alter table clinspace.study_workspace_assumptions
  add constraint study_workspace_assumptions_contract_days_nonnegative
    check (contract_days is null or contract_days >= 0) not valid;

alter table clinspace.study_workspace_assumptions
  validate constraint study_workspace_assumptions_contract_days_nonnegative;

alter table clinspace.study_workspace_assumptions
  add constraint study_workspace_assumptions_site_activation_days_nonnegative
    check (site_activation_days is null or site_activation_days >= 0) not valid;

alter table clinspace.study_workspace_assumptions
  validate constraint study_workspace_assumptions_site_activation_days_nonnegative;
