# Password AutoFill — Railway et Google Play

La préparation ne change ni les routes d'authentification, ni JWT, ni la 2FA. Aucun mot de passe n'est conservé par ce module. Le gestionnaire du téléphone décide des suggestions, de la génération et de la proposition d'enregistrement ; l'application ne peut pas imposer ces dialogues. Ce module utilise les champs natifs et les associations, pas une nouvelle connexion Credential Manager ni des passkeys.

## État sans identifiants

Les champs fonctionnent sans domaine : identifiant courriel, mot de passe actuel et nouveau mot de passe sont distingués. iOS reçoit textContentType et les règles de génération ; Android reçoit autoComplete et importantForAutofill. La sélection manuelle dépend du gestionnaire installé. Aucun succès de génération/enregistrement ne peut être garanti sans test sur appareil. Les codes OTP et leur traitement sont inchangés.

Sans PASSWORD_ASSOCIATION_ORIGIN, aucune association n'est activée. Le backend répond 404/no-store pour les fichiers non configurés. Une configuration renseignée mais invalide fait échouer le démarrage pour éviter une association incorrecte. Ne pas activer de valeurs factices. Les exemples des tests sont exclusivement synthétiques.

## Valeurs à fournir

Backend Railway, variables du service API (pas du service base de données) :

- PASSWORD_ASSOCIATION_ORIGIN : origine HTTPS publique stable du backend, sans /api, chemin, port, paramètres ou identifiants.
- ANDROID_APPLICATION_ID : package réel de l'application publiée.
- ANDROID_SHA256_CERT_FINGERPRINTS : empreinte SHA-256 du certificat **App signing key certificate** de Google Play Console, pas simplement celle de la clé d'upload. Plusieurs empreintes valides peuvent être séparées par des virgules lors d'une rotation. Ne pas publier de certificat debug dans l'association de production.
- APPLE_APPLICATION_IDENTIFIER : facultatif, valeur réelle de l'entitlement application-identifier (préfixe App ID + bundle ID). Ne pas supposer que le préfixe historique est toujours le Team ID.

Compilation Expo, variables dans mobile/.env local ou dans l'environnement de build :

- PASSWORD_ASSOCIATION_ORIGIN : la même origine HTTPS.
- ANDROID_APPLICATION_ID : le même package.
- IOS_BUNDLE_IDENTIFIER : facultatif, bundle ID enregistré pour iOS.

Ces identifiants sont publics ; aucune clé privée ou mot de passe de signature n'est requis dans ces variables. Ne pas changer les identifiants d'une application déjà publiée. Les variables ne sont pas EXPO_PUBLIC : elles servent à la compilation native. Une mise à jour JavaScript seule ne modifie pas les associations natives.

## Railway

1. Déployer le backend et sa base compatible avec le schéma Prisma existant. Fournir DATABASE_URL et les variables de production habituelles ; appliquer les migrations existantes. Cette préparation ne déploie pas les services ni ne change leur facturation.
2. Activer un domaine public HTTPS stable pour le service API et renseigner les variables ci-dessus. PUBLIC_API_URL doit pointer vers cette API avec /api ; mobile EXPO_PUBLIC_API_URL également. PASSWORD_ASSOCIATION_ORIGIN n'a pas /api.
3. Redéployer le backend. Les routes publiques servent directement du JSON, sans JWT ni redirection : /.well-known/assetlinks.json et /.well-known/apple-app-site-association. Chaque plateforme peut être configurée indépendamment.
4. Vérifier avec curl.exe -i suivi de l'URL complète : HTTP 200, Content-Type application/json, aucune redirection ni page HTML. Apple reste en 404 si son identifiant n'est pas configuré.
5. Les fichiers sont générés à la demande en mémoire. Pour obtenir des fichiers physiques, exécuter depuis backend : node scripts/generate-password-associations.js. Ils sont écrits dans tmp/password-associations/.well-known, ignoré par Git. Ne déployer que les fichiers correspondant à la configuration actuelle.

Railway fournit ici l'hébergement choisi par le propriétaire ; aucune offre payante supplémentaire n'est ajoutée. Si cette origine est abandonnée, une origine statique HTTPS gratuite est possible, mais doit être contrôlée durablement et reportée dans la configuration native.

## Android

Le plugin Expo ajoute asset_statements dans strings.xml et sa référence dans AndroidManifest.xml. Le fichier DAL inclut le site et l'application avec la relation get_login_creds. Aucun intent filter handle_all_urls n'est nécessaire pour cette fonctionnalité.

1. Fournir le package et l'origine avant de compiler. Vérifier npx expo config --type public depuis mobile.
2. Générer une nouvelle compilation native avec le processus de signature du projet ; le plugin est appliqué par Expo prebuild/EAS Build. Aucun projet EAS ni certificat n'est créé automatiquement ici.
3. Publier la version signée via Google Play et vérifier l'association dans Play Console. La documentation Google exige une publication pour le partage transparent des identifiants.
4. Tester avec Google Password Manager activé : connexion, inscription, récupération, changement de mot de passe, annulation de la proposition et connexion suivie de la 2FA. Vérifier que les deux champs de confirmation reçoivent des valeurs identiques et que la validation reste active.

## iOS, lorsque nécessaire

Configurer le bundle ID, l'entitlement webcredentials et la capacité Associated Domains sur le compte Apple approprié, puis reconstruire avec un profil de provisioning compatible. Le fichier AASA contient uniquement webcredentials. Une compilation propre à MagicPro est requise : Expo Go n'a pas ses identifiants/signatures. Tenir compte du cache CDN Apple après publication. Les comptes de distribution Apple/Google peuvent avoir leurs propres frais ; aucun achat n'est effectué par cette préparation.

## Vérifications

- Mobile : npm run typecheck puis npm test.
- Backend : npm test -- --runTestsByPath tests/passwordAssociations.test.js (tests indépendants de la base).
- Contrôler les deux URLs publiques après déploiement et tester sur les appareils signés. Les tests unitaires ne prouvent pas qu'un gestionnaire proposera ou enregistrera un mot de passe.

Références : [React Native TextInput](https://reactnative.dev/docs/textinput), [Google Credential Sharing](https://developers.google.com/identity/credential-sharing/set-up), [Apple Associated Domains](https://developer.apple.com/documentation/xcode/supporting-associated-domains), [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/).
