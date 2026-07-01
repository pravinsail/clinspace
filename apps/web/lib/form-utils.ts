export type NumericFieldRule = {
  label: string;
  min?: number;
  max?: number;
  integer?: boolean;
};

export type ParsedNumericField = {
  value: number | null;
  error: string | null;
};

export function parseNumericField(
  value: FormDataEntryValue | null,
  rule: NumericFieldRule
): ParsedNumericField {
  if (typeof value !== "string" || value.trim() === "") {
    return { value: null, error: null };
  }

  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return { value: null, error: `${rule.label} must be a valid number.` };
  }

  if (rule.integer && !Number.isInteger(parsed)) {
    return { value: null, error: `${rule.label} must be a whole number.` };
  }

  if (rule.min !== undefined && parsed < rule.min) {
    return { value: null, error: `${rule.label} must be at least ${rule.min}.` };
  }

  if (rule.max !== undefined && parsed > rule.max) {
    return { value: null, error: `${rule.label} must be at most ${rule.max}.` };
  }

  return { value: parsed, error: null };
}

export function buildActionFeedbackPath(
  pathname: string,
  actionKey: string,
  status: "saved" | "failed" | "validation",
  message?: string
) {
  const params = new URLSearchParams();
  params.set(`${actionKey}Status`, status);
  if (message) {
    params.set(`${actionKey}Message`, message);
  }

  return `${pathname}?${params.toString()}`;
}

export function readActionFeedback(
  searchParams: Record<string, string | string[] | undefined>,
  actionKey: string
) {
  const rawStatus = searchParams[`${actionKey}Status`];
  const rawMessage = searchParams[`${actionKey}Message`];
  const status = Array.isArray(rawStatus) ? rawStatus[0] : rawStatus;
  const message = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;

  if (status !== "saved" && status !== "failed" && status !== "validation") {
    return null;
  }

  if (status === "saved") {
    return {
      variant: "accent" as const,
      title: "Save complete",
      message: message ?? "Changes were saved successfully."
    };
  }

  if (status === "validation") {
    return {
      variant: "warn" as const,
      title: "Validation failed",
      message: message ?? "Review the highlighted inputs and try again."
    };
  }

  return {
    variant: "error" as const,
    title: "Save failed",
    message: message ?? "The update could not be saved."
  };
}
