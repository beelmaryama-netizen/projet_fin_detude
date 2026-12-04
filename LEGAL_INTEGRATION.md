# Documents légaux et demandes de suppression

Les liens sont disponibles à l’inscription, à la connexion et dans les espaces client, employé et administrateur. Les cases des conditions et de déclaration de 14 ans minimum sont décochées. La politique est présentée séparément : privacyNoticeProvided signifie présentation de la notice, pas consentement marketing ni preuve de lecture.

L’API refuse l’inscription sans acceptation, sans déclaration d’âge et avec une version différente. User.legalAcceptance conserve la version, les déclarations et la date serveur ; aucune IP ni date de naissance n’est ajoutée. Les nouvelles créations sociales sont aussi contrôlées. Les comptes existants ne sont pas rétroactivement déclarés consentants. JWT et la 2FA restent en place.

## Installation

Depuis backend, appliquer `npx prisma migrate deploy` puis `npx prisma generate` avant de redémarrer l’API. La migration ajoute uniquement une colonne JSON nullable ; aucun compte existant n’est modifié. La base doit être accessible. Les deux fichiers documents.json (backend/src/legal et mobile/src/features/legal) doivent rester identiques ; un test le vérifie. Une nouvelle version de contenu exige un nouvel identifiant, l’archivage de la précédente et une livraison mobile correspondante. Conserver les textes précédents dans Git ; ne pas réutiliser une version pour un texte différent.

## Statut juridique

Les textes sont provisoires et ne constituent pas une certification de conformité. Avant lancement, confirmer : raison sociale, adresse, responsable et contact officiel de confidentialité, sous-traitants/régions, durées de conservation/sauvegardes et règles commerciales. Faire examiner les clauses applicables aux mineurs et les contrats de prestation. Aucun délai, frais d’annulation ou mandat de responsable n’est inventé. L’adresse info@menagemontreal.ca est uniquement présentée comme contact général publié.

NODE_ENV=production refuse les nouvelles inscriptions tant que documents.status reste draft. Pour publier : compléter et valider les textes, changer leur version et leur statut en published dans les deux fichiers, livrer le mobile et le backend. Ne pas simplement changer ce statut pour contourner les informations manquantes.

## Demande de suppression : traitement humain explicite

GET /legal/account-deletion fournit un formulaire Web indépendant de l’application. POST /legal/deletion/code envoie un code au courriel du compte ; POST /legal/deletion/confirm consomme le code à usage unique et crée un ticket de support avec la référence account-deletion:USER_ID. Les mêmes endpoints sont accessibles sous /api/legal pour le mobile. Les comptes suspendus peuvent également demander la suppression. Les codes de connexion ou récupération ne sont pas acceptés. Les demandes répétées réutilisent le même ticket sans prétendre que le compte est effacé.

Le traitement est manuel : le compte reste présent tant que l’équipe n’a pas exécuté la suppression. Ce module ne fait ni purge automatique ni révocation Apple. L’administration doit surveiller les tickets « Suppression du compte et des données » dans le support existant, vérifier les obligations applicables, effectuer l’effacement et communiquer le résultat. Une réponse au ticket ne supprime aucune donnée.

Avant lancement, rendre cette procédure opérationnelle : inventaire des données liées (adresses, demandes, offres, réservations, photos/PDF, messages, sessions, jetons push, challenges et copies chez les fournisseurs), traitement sécurisé des relations en base, suppression des fichiers et révocation des accès, procédure spécifique pour les comptes salariés et les pièces légalement conservées, cycle des sauvegardes et preuve de traitement. Ne pas confondre suspension et effacement. Aucune durée légale arbitraire n’est fixée par le code. Ne pas activer une connexion Apple en production avant d’avoir prévu la révocation des jetons lors de l’effacement.

La réception réelle des codes dépend du SMTP : MAIL_TRANSPORT=local écrit les messages en développement et ne livre pas de courriel. Le mode démo n’enregistre pas de fausse demande.

## Publication

Les URLs publiques Railway sont /legal/terms, /legal/privacy et /legal/account-deletion. Fournir l’URL de confidentialité et de suppression dans Play Console ; déclarer fidèlement les données réellement collectées. Le domaine HTTPS ne doit pas exiger une connexion pour ces pages. Le traitement effectif des demandes et la politique finale restent indispensables avant de déclarer la conformité.

Références : https://menagemontreal.ca/ ; https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/consentement-personnes-entreprises ; https://support.google.com/googleplay/android-developer/answer/13327111 ; https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/ .
