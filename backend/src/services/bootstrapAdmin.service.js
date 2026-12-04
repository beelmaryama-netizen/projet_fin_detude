import bcrypt from 'bcrypt';
import { z } from 'zod';
const settings = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(12).max(72)
    .regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/)
    .refine(value => Buffer.byteLength(value, 'utf8') <= 72),
});
export async function bootstrapAdmin(db, env = process.env) {
  const result = settings.safeParse({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD });
  if (!result.success) throw new Error('ADMIN_EMAIL valide et ADMIN_PASSWORD requis : 12 caracteres minimum, majuscule, minuscule, chiffre, symbole, 72 octets maximum.');
  const { email, password } = result.data;
  if (['Admin123!', 'change_me'].includes(password)) throw new Error('Mot de passe de demonstration interdit.');
  const passwordHash = await bcrypt.hash(password, 12);
  return db.$transaction(async tx => {
    const existing = await tx.user.findUnique({ where: { email } });
    if (existing) {
      if (existing.role !== 'ADMIN' || existing.authProvider !== 'LOCAL' || existing.status !== 'ACTIVE') throw new Error('Compte existant incompatible : aucune modification effectuee.');
      return { created: false };
    }
    if (await tx.user.count({ where: { role: 'ADMIN' } })) throw new Error('Un administrateur existe deja. Utilisez sa connexion ou sa recuperation de compte.');
    await tx.user.create({ data: {
      email, passwordHash, firstName: 'Admin', lastName: 'MagicPro',
      role: 'ADMIN', authProvider: 'LOCAL', status: 'ACTIVE',
      // Provisioned by the operator; do not falsely mark the email as verified.
      emailVerificationRequired: false, mustChangePassword: false,
    } });
    return { created: true };
  }, { isolationLevel: 'Serializable' });
}
