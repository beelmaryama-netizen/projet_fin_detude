import { jest, describe, it, expect, afterEach } from '@jest/globals';
import { readFileSync } from 'node:fs';
import express from 'express';
import request from 'supertest';
import { legalDocuments, legalAcceptance } from '../src/services/legal.service.js';
import { registerSchema } from '../src/validators/auth.validator.js';
const confirm = jest.fn(async () => ({ id: 'reference', status: 'REQUESTED' }));
jest.unstable_mockModule('../src/services/accountDeletion.service.js', () => ({ requestDeletionCode: jest.fn(async () => ({ id: 'challenge' })), confirmDeletionRequest: confirm }));
const { default: router } = await import('../src/routes/legal.routes.js');
const { errorHandler } = await import('../src/middlewares/errorHandler.js');
const app = express().use(express.json()).use('/legal', router).use(errorHandler);
const accepted = { version: legalDocuments.version, acceptedTerms: true, privacyNoticeProvided: true, atLeast14: true };
afterEach(() => { process.env.NODE_ENV = 'test'; confirm.mockClear(); });
describe('legal acceptance', () => {
 it('matches exactly the mobile text and stores server time', () => {
   expect(JSON.parse(readFileSync('../mobile/src/features/legal/documents.json', 'utf8'))).toEqual(legalDocuments);
   expect(legalAcceptance({ ...accepted, recordedAt: 'fake' }).recordedAt).not.toBe('fake');
 });
 it('rejects missing, unchecked or stale consent, including direct API registrations', () => {
   for (const value of [undefined, { ...accepted, acceptedTerms: false }, { ...accepted, atLeast14: false }, { ...accepted, version: 'old' }]) expect(() => legalAcceptance(value)).toThrow();
   expect(registerSchema.safeParse({ email: 'person@example.test', password: 'Test1234', firstName: 'A', lastName: 'B' }).success).toBe(false);
 });
 it('does not publish draft terms as production-ready', () => {
   process.env.NODE_ENV = 'production';
   expect(() => legalAcceptance(accepted)).toThrow();
 });
});
describe('public pages', () => {
 it('serves terms, privacy and deletion without a login', async () => {
   for (const path of ['terms', 'privacy', 'account-deletion']) await request(app).get('/legal/' + path).expect(200).expect('Content-Type', /html/);
   const page = await request(app).get('/legal/account-deletion');
   expect(page.text).toContain('ne constitue pas une suppression immédiate');
 });
 it('rejects a malformed verification before invoking deletion', async () => {
   await request(app).post('/legal/deletion/confirm').send({ challengeId: 'invalid', code: '123456' }).expect(400);
   expect(confirm).not.toHaveBeenCalled();
 });
});
