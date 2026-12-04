import 'dotenv/config';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { passwordAssociations } from '../src/config/passwordAssociations.js';

const files = passwordAssociations();
if (!files.assetlinks && !files.aasa) throw new Error('No complete association configured; no files generated.');
const directory = new URL('../tmp/password-associations/.well-known/', import.meta.url);
await mkdir(directory, { recursive: true });
for (const [name, value] of [['assetlinks.json', files.assetlinks], ['apple-app-site-association', files.aasa]]) {
  if (value) await writeFile(new URL(name, directory), JSON.stringify(value, null, 2) + '\n');
  else await rm(new URL(name, directory), { force: true });
}
console.log('Configured association files generated under backend/tmp/password-associations/.well-known.');
