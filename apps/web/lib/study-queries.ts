import "server-only";

import { query } from "@/lib/db";
import type { StudyDetail, StudyOverview, StudySite } from "@/lib/studies";

const MART_SCHEMA = process.env.DBT_MART_SCHEMA ?? "marts";

type StudyOverviewRow = {
  source_study_id: string;
  nct_id: string | null;
  brief_title: string | null;
  official_title: string | null;
  study_type: string | null;
  phase_standardized: string | null;
  status_standardized: string | null;
  sponsor_name: string | null;
  sponsor_class: string | null;
  enrollment_target: number | null;
  protocol_complexity_score: number | string | null;
  site_count: number | string;
  country_count: number | string;
};

type StudySiteRow = {
  source_study_id: string;
  nct_id: string | null;
  facility_name: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  country_name: string | null;
  country_code: string | null;
  site_status: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
};

const STUDY_OVERVIEW_QUERY = `
  select
    s.source_study_id,
    s.nct_id,
    s.brief_title,
    s.official_title,
    s.study_type,
    s.phase_standardized,
    s.status_standardized,
    s.sponsor_name,
    s.sponsor_class,
    s.enrollment_target,
    s.protocol_complexity_score,
    count(distinct ss.facility_name) as site_count,
    count(distinct ss.country_code) as country_count
  from ${MART_SCHEMA}.studies s
  left join ${MART_SCHEMA}.study_sites ss
    on ss.source_study_id = s.source_study_id
  group by
    s.source_study_id,
    s.nct_id,
    s.brief_title,
    s.official_title,
    s.study_type,
    s.phase_standardized,
    s.status_standardized,
    s.sponsor_name,
    s.sponsor_class,
    s.enrollment_target,
    s.protocol_complexity_score
  order by s.source_study_id
`;

const STUDY_DETAIL_QUERY = `
  select
    source_study_id,
    nct_id,
    facility_name,
    city,
    state_region,
    postal_code,
    country_name,
    country_code,
    site_status,
    latitude,
    longitude
  from ${MART_SCHEMA}.study_sites
  where source_study_id = $1
  order by facility_name nulls last, country_name nulls last
`;

function toStudyOverview(row: StudyOverviewRow): StudyOverview {
  return {
    sourceStudyId: row.source_study_id,
    nctId: row.nct_id,
    briefTitle: row.brief_title,
    officialTitle: row.official_title,
    studyType: row.study_type,
    phaseStandardized: row.phase_standardized,
    statusStandardized: row.status_standardized,
    sponsorName: row.sponsor_name,
    sponsorClass: row.sponsor_class,
    enrollmentTarget: row.enrollment_target,
    protocolComplexityScore:
      row.protocol_complexity_score === null ? null : Number(row.protocol_complexity_score),
    siteCount: Number(row.site_count),
    countryCount: Number(row.country_count)
  };
}

function toStudySite(row: StudySiteRow): StudySite {
  return {
    sourceStudyId: row.source_study_id,
    nctId: row.nct_id,
    facilityName: row.facility_name,
    city: row.city,
    stateRegion: row.state_region,
    postalCode: row.postal_code,
    countryName: row.country_name,
    countryCode: row.country_code,
    siteStatus: row.site_status,
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude)
  };
}

export async function fetchStudyOverview() {
  const result = await query<StudyOverviewRow>(STUDY_OVERVIEW_QUERY);
  return result.rows.map(toStudyOverview);
}

export async function fetchStudyDetail(sourceStudyId: string): Promise<StudyDetail | null> {
  const studies = await fetchStudyOverview();
  const study = studies.find((item) => item.sourceStudyId === sourceStudyId);
  if (!study) {
    return null;
  }

  const siteResult = await query<StudySiteRow>(STUDY_DETAIL_QUERY, [sourceStudyId]);
  return {
    study,
    sites: siteResult.rows.map(toStudySite)
  };
}
