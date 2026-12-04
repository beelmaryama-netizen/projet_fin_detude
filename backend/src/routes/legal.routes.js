import { Router } from 'express';
import { z } from 'zod';
import { legalDocuments } from '../services/legal.service.js';
import { requestDeletionCode, confirmDeletionRequest } from '../services/accountDeletion.service.js';
import { authLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const page = (title, body) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} — MagicPro</title></head><body><main><h1>${escape(title)}</h1>${body}<p><a href="/legal/terms">Conditions</a> · <a href="/legal/privacy">Confidentialité</a> · <a href="/legal/account-deletion">Suppression du compte</a></p></main></body></html>`;
router.get('/documents', (_req, res) => res.set('Cache-Control', 'no-store').json(legalDocuments));
for (const kind of ['terms', 'privacy']) router.get('/' + kind, (_req, res) => {
  const doc = legalDocuments[kind];
  res.type('html').send(page(doc.title, `<p>Version ${escape(legalDocuments.version)}${legalDocuments.status === 'draft' ? ' — PROVISOIRE, non approuvée pour lancement public' : ''}</p>` + doc.sections.map(([title, text]) => `<h2>${escape(title)}</h2><p>${escape(text)}</p>`).join('')));
});
router.post('/deletion/code', authLimiter, validate(z.object({ email: z.string().trim().toLowerCase().email().max(255) })), asyncHandler(async (req, res) => res.json(await requestDeletionCode(req.body.email))));
router.post('/deletion/confirm', authLimiter, validate(z.object({ challengeId: z.string().uuid(), code: z.string().regex(/^\d{6}$/) })), asyncHandler(async (req, res) => res.status(202).json(await confirmDeletionRequest(req.body.challengeId, req.body.code))));
router.get('/account-deletion', (_req, res) => res.type('html').send(page('Demander la suppression du compte MagicPro', `<p>Cette démarche est disponible sans installer l’application. Un code vérifie votre accès au courriel du compte. La demande sera transmise à l’équipe : elle ne constitue pas une suppression immédiate ni une annulation automatique des réservations.</p><p>L’équipe examinera le compte, les adresses, demandes, photos, documents et sessions. Elle vous informera du traitement et des données dont une conservation est légalement nécessaire. N’envoyez aucune pièce d’identité ici.</p><form id="start"><label>Courriel du compte <input id="email" type="email" autocomplete="email" required maxlength="255"></label><button>Recevoir un code</button></form><form id="confirm" hidden><label>Code reçu <input id="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><label><input id="agree" type="checkbox" required> Je demande la suppression de mon compte et des données associées.</label><button>Confirmer ma demande</button></form><p id="result" role="status" aria-live="polite"></p><script src="/legal/deletion.js" defer></script>`)));
router.get('/deletion.js', (_req, res) => res.type('application/javascript').send(`
let challengeId; const result=document.getElementById('result');
async function post(path,body){const response=await fetch('/legal/deletion/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await response.json();if(!response.ok)throw Error(data.message||'Demande impossible. Réessayez.');return data;}
for(const name of ['start','confirm'])document.getElementById(name).addEventListener('submit',async event=>{event.preventDefault();const button=event.target.querySelector('button');button.disabled=true;try{if(name==='start'){const data=await post('code',{email:document.getElementById('email').value});challengeId=data.id;document.getElementById('confirm').hidden=false;result.textContent='Si un compte actif correspond, un code a été envoyé. Patientez une minute avant un nouvel envoi.';}else{const data=await post('confirm',{challengeId,code:document.getElementById('code').value});result.textContent='Demande enregistrée. Référence : '+data.id+'. La suppression sera traitée par l’équipe ; elle n’est pas encore effectuée.';document.getElementById('confirm').hidden=true;}}catch(error){result.textContent=error.message;}finally{button.disabled=false;}});
`));
export default router;
