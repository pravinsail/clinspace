-- DuckDB/Postgres-friendly seed table DDL. Adjust types/indexes for your app.

CREATE TABLE IF NOT EXISTS "00_sources__source_catalog" (
  "source_id" TEXT,
  "source_name" TEXT,
  "source_type" TEXT,
  "url" TEXT,
  "what_to_use_for" TEXT,
  "license_or_access" TEXT,
  "refresh_frequency_suggested" TEXT,
  "reliability_score" INTEGER,
  "limitations" TEXT
);

CREATE TABLE IF NOT EXISTS "01_public_trial_seed__studies" (
  "study_id" TEXT,
  "nct_id" TEXT,
  "study_short_name" TEXT,
  "study_type" TEXT,
  "therapeutic_area" TEXT,
  "indication" TEXT,
  "phase" TEXT,
  "design_model" TEXT,
  "intervention_model" TEXT,
  "individualized_product_flag" BOOLEAN,
  "requires_tumor_ngs" BOOLEAN,
  "requires_ctdna" BOOLEAN,
  "requires_leukapheresis" BOOLEAN,
  "requires_on_demand_manufacturing" BOOLEAN,
  "requires_central_lab" BOOLEAN,
  "requires_central_imaging" BOOLEAN,
  "target_enrollment_public_or_mock" INTEGER,
  "enrollment_source_class" TEXT,
  "sponsor_public_anchor" TEXT,
  "registry_url" TEXT,
  "source_ids" TEXT,
  "is_public_anchor" BOOLEAN,
  "contains_mock_fields" BOOLEAN
);

CREATE TABLE IF NOT EXISTS "02_program_feasibility__competitive_trial_landscape" (
  "study_id" TEXT,
  "country_code" TEXT,
  "active_recruiting_competing_trials_mock" INTEGER,
  "estimated_same_site_overlap_count_mock" INTEGER,
  "competition_pressure_score_mock" INTEGER,
  "competition_notes" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "02_program_feasibility__countries_master" (
  "country_code" TEXT,
  "country_name" TEXT,
  "region" TEXT,
  "registry_data_availability_score" INTEGER,
  "regulatory_predictability_score" INTEGER,
  "contracting_speed_score" INTEGER,
  "site_network_depth_score" INTEGER,
  "diversity_access_base_score" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "02_program_feasibility__country_feasibility" (
  "program_id" TEXT,
  "study_id" TEXT,
  "country_code" TEXT,
  "country_name" TEXT,
  "region" TEXT,
  "country_feasibility_score" DOUBLE PRECISION,
  "expected_startup_days_mock" INTEGER,
  "patient_epidemiology_fit_score_mock" INTEGER,
  "site_network_depth_score_mock" INTEGER,
  "competitive_trial_pressure_score_mock" INTEGER,
  "diversity_access_score_mock" INTEGER,
  "regulatory_predictability_score_mock" INTEGER,
  "recommended_country_status" TEXT,
  "top_country_risk" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "02_program_feasibility__epidemiology_by_country" (
  "study_id" TEXT,
  "country_code" TEXT,
  "cancer_group" TEXT,
  "incidence_rate_per_100k_mock" DOUBLE PRECISION,
  "annual_diagnosed_cases_mock" INTEGER,
  "estimated_protocol_eligible_patients_mock" INTEGER,
  "estimated_reachable_patients_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT,
  "notes" TEXT
);

CREATE TABLE IF NOT EXISTS "02_program_feasibility__programs" (
  "program_id" TEXT,
  "program_name" TEXT,
  "program_type" TEXT,
  "operating_model_notes" TEXT
);

CREATE TABLE IF NOT EXISTS "02_program_feasibility__vendor_operating_model" (
  "study_id" TEXT,
  "vendor_id" TEXT,
  "vendor_name" TEXT,
  "vendor_type" TEXT,
  "covered_countries" TEXT,
  "capability_fit_score_mock" INTEGER,
  "sla_risk_score_mock" INTEGER,
  "handoff_complexity_score_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "03_protocol_feasibility__document_package_readiness" (
  "study_id" TEXT,
  "document_id" TEXT,
  "document_name" TEXT,
  "required_before_protocol_feasibility_flag" BOOLEAN,
  "status_mock" TEXT,
  "version_mock" TEXT,
  "owner_function_mock" TEXT,
  "days_until_expected_approval_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "03_protocol_feasibility__eligibility_criteria" (
  "study_id" TEXT,
  "criterion_id" TEXT,
  "criterion_text_mock" TEXT,
  "criterion_type" TEXT,
  "criterion_category" TEXT,
  "restrictiveness_score_mock" INTEGER,
  "data_availability_score_mock" INTEGER,
  "screen_failure_driver_flag" BOOLEAN,
  "source_ids" TEXT,
  "data_class" TEXT
);

CREATE TABLE IF NOT EXISTS "03_protocol_feasibility__operational_model_readiness" (
  "study_id" TEXT,
  "operational_domain" TEXT,
  "required_flag" BOOLEAN,
  "readiness_score_mock" INTEGER,
  "primary_risk_mock" TEXT,
  "evidence_required_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "03_protocol_feasibility__protocol_assessment" (
  "study_id" TEXT,
  "protocol_complexity_score_mock" INTEGER,
  "visit_count_mock" INTEGER,
  "procedure_count_mock" INTEGER,
  "participant_burden_score_mock" INTEGER,
  "eligibility_restrictiveness_score_mock" INTEGER,
  "estimated_screen_failure_rate_pct_mock" INTEGER,
  "ctq_risk_score_mock" INTEGER,
  "operational_model_readiness_score_mock" INTEGER,
  "digital_system_feasibility_score_mock" INTEGER,
  "document_package_readiness_score_mock" INTEGER,
  "overall_protocol_feasibility_score_mock" DOUBLE PRECISION,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "03_protocol_feasibility__visit_schedule" (
  "study_id" TEXT,
  "visit_id" TEXT,
  "visit_name" TEXT,
  "planned_day_mock" INTEGER,
  "procedures_mock" TEXT,
  "remote_visit_possible_flag_mock" BOOLEAN,
  "participant_burden_score_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__site_capacity" (
  "site_id" TEXT,
  "study_id" TEXT,
  "weekly_research_visit_slots_mock" INTEGER,
  "available_study_coordinator_fte_mock" DOUBLE PRECISION,
  "pharmacy_capacity_score_mock" INTEGER,
  "lab_sample_processing_score_mock" INTEGER,
  "imaging_capacity_score_mock" INTEGER,
  "apheresis_capacity_score_mock" INTEGER,
  "overall_capacity_score_mock" INTEGER,
  "capacity_risk_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__site_financial_contracting" (
  "site_id" TEXT,
  "study_id" TEXT,
  "budget_variance_vs_benchmark_pct_mock" INTEGER,
  "fmv_within_threshold_flag_mock" BOOLEAN,
  "payment_complexity_score_mock" INTEGER,
  "contracting_risk_score_mock" INTEGER,
  "financial_contracting_feasibility_score_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__site_patient_pool" (
  "site_id" TEXT,
  "study_id" TEXT,
  "local_patient_pool_claimed_annual_mock" INTEGER,
  "historical_monthly_enrollment_rate_mock" DOUBLE PRECISION,
  "forecast_monthly_enrollment_rate_mock" DOUBLE PRECISION,
  "required_monthly_enrollment_rate_mock" INTEGER,
  "recruitment_feasibility_ratio_mock" DOUBLE PRECISION,
  "patient_pool_evidence_type_mock" TEXT,
  "patient_pool_evidence_confidence_score_mock" INTEGER,
  "screen_failure_rate_pct_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__site_qualification_validation" (
  "site_id" TEXT,
  "study_id" TEXT,
  "qualification_call_completed_flag_mock" BOOLEAN,
  "qualification_visit_required_flag_mock" BOOLEAN,
  "validated_answer_pct_mock" INTEGER,
  "discrepancy_count_mock" INTEGER,
  "open_followup_item_count_mock" INTEGER,
  "qualification_outcome_mock" TEXT,
  "qualification_validation_score_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__site_quality_history" (
  "site_id" TEXT,
  "study_id" TEXT,
  "prior_major_audit_findings_mock" INTEGER,
  "protocol_deviation_rate_per_patient_mock" DOUBLE PRECISION,
  "average_query_rate_per_visit_mock" DOUBLE PRECISION,
  "data_entry_timeliness_days_mock" INTEGER,
  "average_capa_closure_days_mock" INTEGER,
  "historical_quality_score_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__site_startup_readiness" (
  "site_id" TEXT,
  "study_id" TEXT,
  "ec_irb_submission_ready_flag_mock" BOOLEAN,
  "expected_ec_irb_approval_days_mock" INTEGER,
  "expected_contract_cycle_days_mock" INTEGER,
  "expected_budget_cycle_days_mock" INTEGER,
  "training_completion_pct_mock" INTEGER,
  "siv_ready_flag_mock" BOOLEAN,
  "startup_readiness_score_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "04_site_feasibility__sites" (
  "site_id" TEXT,
  "study_id" TEXT,
  "site_name_mock" TEXT,
  "country_code" TEXT,
  "site_type_mock" TEXT,
  "prior_sponsor_experience_flag_mock" BOOLEAN,
  "pi_indication_experience_score_mock" INTEGER,
  "gcp_training_current_flag_mock" BOOLEAN,
  "has_molecular_testing_access_mock" BOOLEAN,
  "has_central_imaging_experience_mock" BOOLEAN,
  "has_pharmacy_capacity_mock" BOOLEAN,
  "has_apheresis_capability_mock" BOOLEAN,
  "active_competing_trials_mock" INTEGER,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__approvals" (
  "approval_id" TEXT,
  "study_id" TEXT,
  "approval_stage" TEXT,
  "approval_status" TEXT,
  "review_round_mock" INTEGER,
  "unresolved_comment_count_mock" INTEGER,
  "decision_rationale_mock" TEXT,
  "decision_date_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__blockers" (
  "blocker_id" TEXT,
  "scope_type" TEXT,
  "scope_id" TEXT,
  "study_id" TEXT,
  "rule_id" TEXT,
  "severity" TEXT,
  "blocker_status" TEXT,
  "blocker_description_mock" TEXT,
  "recommended_mitigation_mock" TEXT,
  "owner_role_mock" TEXT,
  "due_date_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__evidence_register" (
  "evidence_id" TEXT,
  "linked_scope_type" TEXT,
  "linked_scope_id" TEXT,
  "study_id" TEXT,
  "evidence_type" TEXT,
  "evidence_title_mock" TEXT,
  "source_system_mock" TEXT,
  "evidence_date_mock" TEXT,
  "evidence_confidence_score_mock" INTEGER,
  "freshness_status_mock" TEXT,
  "verified_by_role_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__feasibility_requests" (
  "request_id" TEXT,
  "program_id" TEXT,
  "study_id" TEXT,
  "request_type" TEXT,
  "request_priority" TEXT,
  "requested_by_role_mock" TEXT,
  "intake_status" TEXT,
  "intake_completeness_pct_mock" INTEGER,
  "target_decision_date_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__feasibility_scores" (
  "scope_type" TEXT,
  "scope_id" TEXT,
  "study_id" TEXT,
  "program_id" TEXT,
  "overall_feasibility_score_mock" DOUBLE PRECISION,
  "confidence_score_mock" DOUBLE PRECISION,
  "score_band" TEXT,
  "selected_status_recommendation" TEXT,
  "top_score_driver" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__handoff_readiness" (
  "handoff_id" TEXT,
  "study_id" TEXT,
  "handoff_item" TEXT,
  "target_system_or_process" TEXT,
  "handoff_status_mock" TEXT,
  "owner_role_mock" TEXT,
  "expected_transfer_date_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__questionnaire_definitions" (
  "question_id" TEXT,
  "question_text" TEXT,
  "question_domain" TEXT,
  "answer_type" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__questionnaire_responses" (
  "response_id" TEXT,
  "site_id" TEXT,
  "study_id" TEXT,
  "question_id" TEXT,
  "answer_value_mock" TEXT,
  "response_status_mock" TEXT,
  "evidence_attached_flag_mock" BOOLEAN,
  "last_updated_mock" TEXT,
  "data_class" TEXT,
  "source_ids" TEXT
);

CREATE TABLE IF NOT EXISTS "05_controls__scoring_rules" (
  "rule_id" TEXT,
  "scope_type" TEXT,
  "rule_expression_pseudocode" TEXT,
  "blocker_type" TEXT,
  "rule_description" TEXT,
  "recommended_action" TEXT
);

CREATE TABLE IF NOT EXISTS "data_dictionary" (
  "file" TEXT,
  "column" TEXT,
  "inferred_type" TEXT,
  "example_value" TEXT,
  "mock_flag_guidance" TEXT
);
