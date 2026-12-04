import 'dotenv/config';
import { prisma } from '../src/config/prisma.js';
import { bootstrapAdmin } from '../src/services/bootstrapAdmin.service.js';
try {
  const result = await bootstrapAdmin(prisma);
  console.log(result.created ? 'Administrateur cree. Connectez-vous dans MagicPro, puis retirez ADMIN_PASSWORD des variables Railway.' : 'Administrateur deja present. Aucun identifiant ni mot de passe modifie.');
} catch (error) {
  // Never log Prisma query details, connection URLs, environment or passwords.
  console.error(error?.name === 'PrismaClientKnownRequestError' || error?.name === 'PrismaClientInitializationError'
    ? 'Creation impossible : verifiez la connexion, les migrations et les logs non sensibles. Aucune reinitialisation automatique.'
    : error instanceof Error && error.message.startsWith('ADMIN_EMAIL') ? error.message
    : 'Creation refusee ou impossible. Verifiez si un compte ou un administrateur existe deja. Aucun compte existant ne sera modifie.');
  process.exitCode = 1;
} finally { await prisma.$disconnect(); }
