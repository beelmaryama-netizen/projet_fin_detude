import { jest, it, expect } from '@jest/globals';
const upsert = jest.fn(async ({ create }) => ({ ...create, createdAt: new Date(), reply: null }));
const findUnique = jest.fn();
const createChallenge = jest.fn(async () => ({ id: 'challenge' }));
const consumeCode = jest.fn();
jest.unstable_mockModule('../src/config/prisma.js', () => ({ prisma: { user: { findUnique }, supportTicket: { upsert } } }));
jest.unstable_mockModule('../src/services/challenges.service.js', () => ({ createChallenge, consumeCode }));
const { requestDeletionCode, confirmDeletionRequest } = await import('../src/services/accountDeletion.service.js');
it('permits a suspended user to initiate deletion and hides unknown account existence', async () => {
 findUnique.mockResolvedValueOnce({ id: 'user', email: 'a@example.test', status: 'SUSPENDED' }).mockResolvedValueOnce(null);
 await requestDeletionCode('a@example.test');
 expect(createChallenge.mock.calls[0][0].id).toBe('user');
 await expect(requestDeletionCode('unknown@example.test')).resolves.toEqual({ id: 'challenge' });
});
it('requires an account-deletion OTP and deduplicates the persisted support request', async () => {
 consumeCode.mockResolvedValue({ user: { id: 'user', firstName: 'A', lastName: 'B', role: 'CLIENT' } });
 const first = await confirmDeletionRequest('challenge', '123456');
 const second = await confirmDeletionRequest('other', '654321');
 expect(consumeCode).toHaveBeenCalledWith('challenge', '123456', ['account-deletion']);
 expect(first.id).toBe(second.id);
 expect(first.status).toBe('REQUESTED');
 expect(upsert.mock.calls[0][0].create.reference).toBe('account-deletion:user');
 consumeCode.mockRejectedValueOnce(new Error('Expired code'));
 const count = upsert.mock.calls.length;
 await expect(confirmDeletionRequest('expired', '123456')).rejects.toThrow();
 expect(upsert.mock.calls.length).toBe(count);
});
