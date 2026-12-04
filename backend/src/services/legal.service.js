import { readFileSync } from 'node:fs';
import { AppError } from '../utils/AppError.js';
export const legalDocuments = JSON.parse(readFileSync(new URL('../legal/documents.json', import.meta.url), 'utf8'));
export function legalAcceptance(input) {
  if (process.env.NODE_ENV === 'production' && legalDocuments.status !== 'published') throw new AppError(503, 'Les inscriptions ouvriront après publication des documents légaux.');
  if (!input || input.acceptedTerms !== true || input.privacyNoticeProvided !== true || input.atLeast14 !== true || input.version !== legalDocuments.version) throw new AppError(400, 'Consultez les documents en vigueur, confirmez avoir au moins 14 ans et acceptez les conditions.');
  return { version: legalDocuments.version, acceptedTerms: true, privacyNoticeProvided: true, atLeast14: true, recordedAt: new Date().toISOString() };
}
