import { Router } from 'express';
import { passwordAssociations } from '../config/passwordAssociations.js';

export function createPasswordAssociationRouter(env = process.env) {
  const files = passwordAssociations(env);
  const router = Router();
  for (const [path, value] of [
    ['/assetlinks.json', files.assetlinks],
    ['/apple-app-site-association', files.aasa],
  ]) {
    router.get(path, (_req, res) => {
      if (!value) return res.set('Cache-Control', 'no-store').status(404).json({ message: 'Association not configured' });
      return res.set('Cache-Control', 'public, max-age=300').json(value);
    });
  }
  return router;
}
