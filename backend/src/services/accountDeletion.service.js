import crypto from 'node:crypto';
import { prisma } from '../config/prisma.js';
import { createChallenge, consumeCode } from './challenges.service.js';
export async function requestDeletionCode(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  return createChallenge(user ?? { email }, 'account-deletion');
}
export async function confirmDeletionRequest(challengeId, code) {
  const { user } = await consumeCode(challengeId, code, ['account-deletion']);
  // Stable request ID makes repeats/concurrent confirmations idempotent.
  const hex = crypto.createHash('sha256').update('account-deletion:' + user.id).digest('hex');
  const id = `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20,32)}`;
  const ticket = await prisma.supportTicket.upsert({ where: { id }, update: {}, create: {
    id, ownerId: user.id, author: `${user.firstName} ${user.lastName}`, role: user.role,
    subject: 'Suppression du compte et des données', reference: 'account-deletion:' + user.id,
    message: 'Demande de suppression du compte et des renseignements associés, confirmée par code à usage unique. Examiner les fichiers, fournisseurs, sessions, sauvegardes et obligations de conservation. Communiquer le résultat et les exceptions à la personne. Ne pas confondre suspension et suppression.',
  } });
  return { id: ticket.id, requestedAt: ticket.createdAt, status: 'REQUESTED', reply: ticket.reply };
}
