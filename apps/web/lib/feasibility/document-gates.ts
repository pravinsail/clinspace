import type { AssessmentDocument, DocumentGateStatus, DocumentStatus } from "@/lib/feasibility/types";

const ACCEPTABLE_DOCUMENT_STATUSES: DocumentStatus[] = [
  "Draft available",
  "Final available",
  "Approved",
  "Not applicable"
];

function isAvailable(status: DocumentStatus) {
  return ACCEPTABLE_DOCUMENT_STATUSES.includes(status);
}

export function buildDocumentGateStatus(documents: AssessmentDocument[]): DocumentGateStatus {
  const protocolMissing = documents
    .filter((document) => document.protocolRequired && !isAvailable(document.status))
    .map((document) => document.documentName);

  const finalSelectionMissing = documents
    .filter((document) => document.finalSelectionRequired && !isAvailable(document.status))
    .map((document) => document.documentName);

  return {
    protocolGate: protocolMissing.length === 0,
    finalSelectionGate: finalSelectionMissing.length === 0,
    protocolMissing,
    finalSelectionMissing
  };
}
