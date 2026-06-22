import { callAppApi } from "./supabaseClient.js";

export async function askAssistant(input) {
  return callAppApi("chat", {
    conversationId: input.conversationId || null,
    matterId: input.matterId || null,
    message: input.message,
    jurisdiction: input.jurisdiction,
    idempotencyKey: input.idempotencyKey
  }, { timeout: 60000 });
}

export async function reviewDocument(input) {
  return callAppApi("review-document", {
    matterId: input.matterId || null,
    documentId: input.documentId || null,
    title: input.title,
    documentType: input.documentType,
    sourceText: input.sourceText,
    jurisdiction: input.jurisdiction,
    idempotencyKey: input.idempotencyKey
  }, { timeout: 70000 });
}

export async function runCompanyReport(input) {
  return callAppApi("company-report", {
    companyName: input.companyName,
    identifierType: input.identifierType,
    identifierValue: input.identifierValue,
    jurisdiction: input.jurisdiction,
    website: input.website
  }, { timeout: 30000 });
}

export async function getCompanyReportStatus(reportId) {
  return callAppApi("company-report-status", { reportId }, { timeout: 20000 });
}

export async function generateAgreement(input) {
  return callAppApi("generate-agreement", {
    matterId: input.matterId || null,
    title: input.title,
    agreementType: input.agreementType,
    jurisdiction: input.jurisdiction,
    parties: input.parties,
    terms: input.terms,
    language: input.language,
    tone: input.tone,
    idempotencyKey: input.idempotencyKey
  }, { timeout: 70000 });
}
