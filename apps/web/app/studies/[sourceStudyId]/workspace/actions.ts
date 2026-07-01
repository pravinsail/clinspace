"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { buildActionFeedbackPath, parseNumericField } from "@/lib/form-utils";
import {
  importWorkspaceExtensionRows,
  saveWorkspaceAssumption
} from "@/lib/workspace-service";
import {
  defaultWorkspaceAssumption,
  type WorkspaceCustomAttribute,
  type WorkspaceCustomCheck
} from "@/lib/workspace";

function parseBoolean(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return null;
}

function parseDelimitedLines(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim() === "") {
    return [];
  }

  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split("|").map((part) => part.trim()));
}

function parseCustomAttributes(
  value: FormDataEntryValue | null,
  kind: WorkspaceCustomAttribute["kind"]
): WorkspaceCustomAttribute[] {
  return parseDelimitedLines(value)
    .filter((parts) => parts[0] && parts[1])
    .map((parts) => ({
      id: null,
      workspaceId: null,
      kind,
      name: parts[0],
      value: parts[1],
      valueType: (parts[2] as WorkspaceCustomAttribute["valueType"]) || "text",
      operator: parts[3] || null,
      unit: parts[4] || null,
      notes: parts[5] || null
    }));
}

function parseCustomChecks(value: FormDataEntryValue | null): WorkspaceCustomCheck[] {
  return parseDelimitedLines(value)
    .filter((parts) => parts[0])
    .map((parts) => ({
      id: null,
      workspaceId: null,
      checkName: parts[0],
      checkScope: (parts[1] as WorkspaceCustomCheck["checkScope"]) || "Program",
      requirementLevel: (parts[2] as WorkspaceCustomCheck["requirementLevel"]) || "Required",
      status: (parts[3] as WorkspaceCustomCheck["status"]) || "Not checked",
      rationale: parts[4] || null,
      actionNeeded: parts[5] || null
    }));
}

function parseCsvLine(line: string) {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === "\"") {
      if (inQuotes && next === "\"") {
        current += "\"";
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

function parseCsvRecords(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [];
  }

  const headers = parseCsvLine(lines[0]).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce<Record<string, string>>((record, header, index) => {
      record[header] = values[index] ?? "";
      return record;
    }, {});
  });
}

async function readCsvInput(textValue: FormDataEntryValue | null, fileValue: FormDataEntryValue | null) {
  if (fileValue instanceof File && fileValue.size > 0) {
    return fileValue.text();
  }

  if (typeof textValue === "string") {
    return textValue.trim();
  }

  return "";
}

function parseImportedAttributes(
  records: Record<string, string>[],
  kind: WorkspaceCustomAttribute["kind"]
) {
  return records
    .filter((record) => (record.name ?? "").trim() && (record.value ?? "").trim())
    .map<WorkspaceCustomAttribute>((record) => ({
      id: null,
      workspaceId: null,
      kind,
      name: record.name.trim(),
      value: record.value.trim(),
      valueType: (record.value_type?.trim() as WorkspaceCustomAttribute["valueType"]) || "text",
      operator: record.operator?.trim() || null,
      unit: record.unit?.trim() || null,
      notes: record.notes?.trim() || null
    }));
}

function parseImportedChecks(records: Record<string, string>[]) {
  return records
    .filter((record) => (record.check_name ?? "").trim())
    .map<WorkspaceCustomCheck>((record) => ({
      id: null,
      workspaceId: null,
      checkName: record.check_name.trim(),
      checkScope: (record.check_scope?.trim() as WorkspaceCustomCheck["checkScope"]) || "Program",
      requirementLevel:
        (record.requirement_level?.trim() as WorkspaceCustomCheck["requirementLevel"]) || "Required",
      status: (record.status?.trim() as WorkspaceCustomCheck["status"]) || "Not checked",
      rationale: record.rationale?.trim() || null,
      actionNeeded: record.action_needed?.trim() || null
    }));
}

export async function saveWorkspaceAction(sourceStudyId: string, formData: FormData) {
  const pathname = `/studies/${sourceStudyId}/workspace`;
  if (!isDatabaseConfigured()) {
    redirect(
      buildActionFeedbackPath(
        pathname,
        "workspaceSave",
        "failed",
        "Database-backed workspace saves are unavailable in mock mode."
      )
    );
  }

  const targetCountries = typeof formData.get("targetCountries") === "string"
    ? formData
        .get("targetCountries")!
        .toString()
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const base = defaultWorkspaceAssumption(sourceStudyId, targetCountries);
  const customAssumptions = parseCustomAttributes(formData.get("customAssumptions"), "assumption");
  const customConstraints = parseCustomAttributes(formData.get("customConstraints"), "constraint");
  const customChecks = parseCustomChecks(formData.get("customChecks"));
  const plannedSiteCount = parseNumericField(formData.get("plannedSiteCount"), {
    label: "Planned Site Count",
    min: 0,
    integer: true
  });
  const plannedCountryCount = parseNumericField(formData.get("plannedCountryCount"), {
    label: "Planned Country Count",
    min: 0,
    integer: true
  });
  const recruitmentMonths = parseNumericField(formData.get("recruitmentMonths"), {
    label: "Recruitment Months",
    min: 0,
    integer: true
  });
  const startupDays = parseNumericField(formData.get("startupDays"), {
    label: "Startup Days",
    min: 0,
    integer: true
  });
  const irbDays = parseNumericField(formData.get("irbDays"), {
    label: "IRB Days",
    min: 0,
    integer: true
  });
  const contractDays = parseNumericField(formData.get("contractDays"), {
    label: "Contract Days",
    min: 0,
    integer: true
  });
  const siteActivationDays = parseNumericField(formData.get("siteActivationDays"), {
    label: "Site Activation Days",
    min: 0,
    integer: true
  });
  const screenFailRate = parseNumericField(formData.get("screenFailRate"), {
    label: "Screen-Fail Rate",
    min: 0,
    max: 1
  });
  const dropoutRate = parseNumericField(formData.get("dropoutRate"), {
    label: "Dropout Rate",
    min: 0,
    max: 1
  });
  const monthlyEnrollmentTarget = parseNumericField(formData.get("monthlyEnrollmentTarget"), {
    label: "Monthly Enrollment Target",
    min: 0
  });
  const targetActiveSites = parseNumericField(formData.get("targetActiveSites"), {
    label: "Target Active Sites",
    min: 0,
    integer: true
  });
  const procedureBurdenScore = parseNumericField(formData.get("procedureBurdenScore"), {
    label: "Procedure Burden Score",
    min: 0
  });
  const visitBurdenScore = parseNumericField(formData.get("visitBurdenScore"), {
    label: "Visit Burden Score",
    min: 0
  });
  const eligibilityRestrictivenessScore = parseNumericField(
    formData.get("eligibilityRestrictivenessScore"),
    {
      label: "Eligibility Restrictiveness Score",
      min: 0
    }
  );
  const safetyMonitoringComplexityScore = parseNumericField(
    formData.get("safetyMonitoringComplexityScore"),
    {
      label: "Safety Monitoring Complexity Score",
      min: 0
    }
  );
  const dataCaptureComplexityScore = parseNumericField(
    formData.get("dataCaptureComplexityScore"),
    {
      label: "Data Capture Complexity Score",
      min: 0
    }
  );

  const validationErrors = [
    plannedSiteCount,
    plannedCountryCount,
    recruitmentMonths,
    startupDays,
    irbDays,
    contractDays,
    siteActivationDays,
    screenFailRate,
    dropoutRate,
    monthlyEnrollmentTarget,
    targetActiveSites,
    procedureBurdenScore,
    visitBurdenScore,
    eligibilityRestrictivenessScore,
    safetyMonitoringComplexityScore,
    dataCaptureComplexityScore
  ]
    .map((result) => result.error)
    .filter((error): error is string => Boolean(error));

  if (validationErrors.length > 0) {
    redirect(
      buildActionFeedbackPath(pathname, "workspaceSave", "validation", validationErrors.join(" "))
    );
  }

  try {
    await saveWorkspaceAssumption({
      ...base,
      scenarioName: String(formData.get("scenarioName") || "Baseline"),
      plannedSiteCount: plannedSiteCount.value,
      plannedCountryCount: plannedCountryCount.value,
      recruitmentMonths: recruitmentMonths.value,
      startupDays: startupDays.value,
      irbDays: irbDays.value,
      contractDays: contractDays.value,
      siteActivationDays: siteActivationDays.value,
      screenFailRate: screenFailRate.value,
      dropoutRate: dropoutRate.value,
      monthlyEnrollmentTarget: monthlyEnrollmentTarget.value,
      protocolVersion: String(formData.get("protocolVersion") || ""),
      targetActiveSites: targetActiveSites.value,
      imagingRequired: String(formData.get("imagingRequired") || ""),
      centralLabRequired: parseBoolean(formData.get("centralLabRequired")),
      pharmacyRequired: parseBoolean(formData.get("pharmacyRequired")),
      storageRequirement: String(formData.get("storageRequirement") || ""),
      digitalComponentRequired: parseBoolean(formData.get("digitalComponentRequired")),
      diversityObjective: String(formData.get("diversityObjective") || ""),
      procedureBurdenScore: procedureBurdenScore.value,
      visitBurdenScore: visitBurdenScore.value,
      eligibilityRestrictivenessScore: eligibilityRestrictivenessScore.value,
      safetyMonitoringComplexityScore: safetyMonitoringComplexityScore.value,
      dataCaptureComplexityScore: dataCaptureComplexityScore.value,
      customAttributes: [...customAssumptions, ...customConstraints],
      customChecks,
      notes: String(formData.get("notes") || "")
    });

    revalidatePath(`/studies/${sourceStudyId}`);
    revalidatePath(pathname);
    revalidatePath(`/studies/${sourceStudyId}/forecast`);
  } catch (error) {
    console.error("Failed to save workspace assumptions.", error);
    redirect(
      buildActionFeedbackPath(
        pathname,
        "workspaceSave",
        "failed",
        "Workspace assumptions could not be saved."
      )
    );
  }

  redirect(buildActionFeedbackPath(pathname, "workspaceSave", "saved"));
}

export async function importWorkspaceExtensionsAction(sourceStudyId: string, formData: FormData) {
  const pathname = `/studies/${sourceStudyId}/workspace`;
  if (!isDatabaseConfigured()) {
    redirect(
      buildActionFeedbackPath(
        pathname,
        "workspaceImport",
        "failed",
        "Workspace imports are unavailable in mock mode."
      )
    );
  }

  const scenarioName = String(formData.get("scenarioName") || "Baseline");
  const importMode = formData.get("importMode") === "replace" ? "replace" : "append";

  const assumptionsCsv = await readCsvInput(
    formData.get("assumptionsCsvText"),
    formData.get("assumptionsCsvFile")
  );
  const constraintsCsv = await readCsvInput(
    formData.get("constraintsCsvText"),
    formData.get("constraintsCsvFile")
  );
  const checksCsv = await readCsvInput(
    formData.get("checksCsvText"),
    formData.get("checksCsvFile")
  );

  const attributes = [
    ...parseImportedAttributes(parseCsvRecords(assumptionsCsv), "assumption"),
    ...parseImportedAttributes(parseCsvRecords(constraintsCsv), "constraint")
  ];
  const checks = parseImportedChecks(parseCsvRecords(checksCsv));

  try {
    await importWorkspaceExtensionRows({
      sourceStudyId,
      scenarioName,
      mode: importMode,
      attributes,
      checks,
      sourceLabel: "workspace import form"
    });

    revalidatePath(`/studies/${sourceStudyId}`);
    revalidatePath(pathname);
    revalidatePath(`/studies/${sourceStudyId}/forecast`);
  } catch (error) {
    console.error("Failed to import workspace extensions.", error);
    redirect(
      buildActionFeedbackPath(
        pathname,
        "workspaceImport",
        "failed",
        "Workspace extension import could not be completed."
      )
    );
  }

  redirect(
    buildActionFeedbackPath(
      pathname,
      "workspaceImport",
      "saved",
      "Workspace extensions were imported successfully."
    )
  );
}
