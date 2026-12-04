import { jest, it, expect } from '@jest/globals';
import bcrypt from 'bcrypt';
import { bootstrapAdmin } from '../src/services/bootstrapAdmin.service.js';
const env = { ADMIN_EMAIL: ' ADMIN@example.test ', ADMIN_PASSWORD: 'TestOnly!Admin2026' };
function database(existing = null, count = 0) {
 const tx = { user: { findUnique: jest.fn(async () => existing), count: jest.fn(async () => count), create: jest.fn(async () => ({})) } };
 return { tx, $transaction: jest.fn(async action => action(tx)) };
}
it('creates only the first admin and hashes its password without returning credentials', async () => {
 const db = database();
 await expect(bootstrapAdmin(db, env)).resolves.toEqual({ created: true });
 const data = db.tx.user.create.mock.calls[0][0].data;
 expect(data.email).toBe('admin@example.test');
 expect(data.role).toBe('ADMIN');
 expect(data.passwordHash).not.toBe(env.ADMIN_PASSWORD);
 expect(await bcrypt.compare(env.ADMIN_PASSWORD, data.passwordHash)).toBe(true);
 expect(data.emailVerifiedAt).toBeUndefined();
});
it('never overwrites an existing admin', async () => {
 const db = database({ role: 'ADMIN', authProvider: 'LOCAL', status: 'ACTIVE' });
 await expect(bootstrapAdmin(db, env)).resolves.toEqual({ created: false });
 expect(db.tx.user.create).not.toHaveBeenCalled();
});
it('refuses elevation, suspended accounts and additional administrators', async () => {
 for (const db of [database({ role: 'CLIENT' }), database({ role: 'ADMIN', authProvider: 'LOCAL', status: 'SUSPENDED' }), database(null, 1)]) {
  await expect(bootstrapAdmin(db, env)).rejects.toThrow();
  expect(db.tx.user.create).not.toHaveBeenCalled();
 }
});
it('rejects missing, weak and oversized passwords without touching the database', async () => {
 for (const password of [undefined, 'Admin123!', 'change_me', 'A'.repeat(73)+'a1!']) {
  const db = database();
  await expect(bootstrapAdmin(db, { ...env, ADMIN_PASSWORD: password })).rejects.toThrow();
  expect(db.$transaction).not.toHaveBeenCalled();
 }
});
