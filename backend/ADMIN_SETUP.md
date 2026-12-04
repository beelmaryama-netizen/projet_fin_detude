# Initialiser le premier administrateur Railway

Configurer ADMIN_EMAIL et ADMIN_PASSWORD dans le service backend uniquement. Le mot de passe doit contenir au moins 12 caracteres, une majuscule, une minuscule, un chiffre et un symbole, et tenir dans 72 octets. Ne pas partager ces variables ni executer le seed de demonstration.

Apres deploiement de cette version et application des migrations, executer dans le conteneur backend Railway :

```sh
npm run admin:create
```

Le script cree uniquement le premier administrateur, avec bcrypt. Il ne modifie aucun compte existant, ne transforme pas un client en administrateur et ne reinitialise jamais un mot de passe. Une relance avec le meme administrateur actif ne change rien. Aucun courriel de verification n'est invente : l'adresse n'est pas marquee verifiee. Le compte est provisionne par l'operateur et peut se connecter sans verification d'inscription publique. La 2FA des autres comptes est inchangee.

Si aucun terminal distant n'est disponible, utiliser temporairement la commande Pre-Deploy suivante dans Railway :

```sh
npx prisma migrate deploy && npm run admin:create
```

Apres le message de creation et une connexion reussie, remettre Pre-Deploy a `npx prisma migrate deploy` et retirer ADMIN_PASSWORD dans le meme ensemble de changements avant de redeployer. Ne pas laisser admin:create dans Start Command. Une fois retiree, cette variable n'est pas necessaire a la connexion : seule l'empreinte du mot de passe reste en base.

Les inscriptions publiques restent soumises aux conditions legales et au courriel : cette initialisation ne contourne pas ces controles pour les clients. La creation n'est pas executee par les tests unitaires sur la base de production.
