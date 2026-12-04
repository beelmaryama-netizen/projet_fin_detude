import { z } from 'zod';
export const legalSchema = z.object({ version: z.string().max(80), acceptedTerms: z.literal(true), privacyNoticeProvided: z.literal(true), atLeast14: z.literal(true) });
