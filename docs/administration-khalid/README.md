# MagiquePro — Administration de Khalid

Cette documentation présente la contribution de **Khalid Asseffar** à **SCRUM-17 — Tableau de bord de l’employeur**, dans la version intégrée du projet au **2 décembre 2026**. Les écrans sont présents dans le code ; leur présence ne constitue pas une validation manuelle de leur fonctionnement. Les résultats réellement vérifiés sont détaillés dans [VALIDATION.md](VALIDATION.md).

## Version et attribution

| Élément | Référence |
| --- | --- |
| Version intégrée examinée | `main`, commit `29c7e04ce18753cd33ad99dc41c1128f1e2bb208` |
| Branche de préparation de cette livraison | `feature/SCRUM-17-livraison-khalid`, créée depuis cette version de `main` |
| Travaux personnels d’origine | Khalid, compte GitHub `motbravea`, branche `feature/khalid-dashboard-administrateur`, commit `f9db0b37b8928dcee5b97503019e0b2c98c80ab4` |
| Intégration de l’administration | Yosri, compte `yosri-gif`, [PR #11](https://github.com/beelmaryama-netizen/projet_fin_detude/pull/11), commit d’intégration `d703693`, fusion `9bbc46a` |

L’interface d’administration d’origine est la contribution personnelle de Khalid. Son adaptation au projet partagé et son intégration ont été réalisées ensuite par Yosri. Le commit `f9db0b3` n’est pas un ancêtre de `29c7e04` : la présence de l’interface dans `main` ne signifie donc pas que ce commit précis y a été fusionné. Les adaptateurs API, l’authentification et la persistance partagée de la version intégrée sont des travaux d’équipe et ne sont pas revendiqués ici comme une réalisation personnelle de Khalid.

## Périmètre personnel : sept écrans

Les numéros correspondent au catalogue UX fourni pour le projet.

| Écran | Fonctionnalités présentes dans le code intégré | Source principale |
| --- | --- | --- |
| **45 — Tableau de bord** | Quatre indicateurs, périodes semaine/mois, mini-graphiques, accès aux listes et actions rapides | [AdminHomeScreen.tsx](../../mobile/src/features/employer/screens/AdminHomeScreen.tsx) |
| **46 — Demandes des clients** | Recherche par client, service, ville ou référence ; filtres de statut ; cartes ; résultat vide et réinitialisation | [AdminHomeScreen.tsx](../../mobile/src/features/employer/screens/AdminHomeScreen.tsx) |
| **47 — Détail d’une demande** | Fenêtre de détail : client, prestation, dates, lieu, besoin, pièces jointes et accès aux actions | [EmployerRequestDetails.tsx](../../mobile/src/features/employer/components/EmployerRequestDetails.tsx) |
| **54 — Toutes les missions** | Liste, recherche, filtres par statut, employé, service et date, état vide et accès au dossier | Fonction `MissionsList` dans [AdminMissionScreens.tsx](../../mobile/src/features/employer/screens/AdminMissionScreens.tsx) |
| **61 — Catalogue des services** | Recherche, filtres actif/désactivé, modification du nom et de la description, activation et validation des saisies | Fonction `ServiceCatalogue` dans [AdminExtraScreens.tsx](../../mobile/src/features/employer/screens/AdminExtraScreens.tsx) |
| **62 — Rapports et statistiques** | Périodes semaine/mois/historique, demandes, offres, missions et répartition par catégorie | Fonction `Reports` dans [AdminExtraScreens.tsx](../../mobile/src/features/employer/screens/AdminExtraScreens.tsx) |
| **63 — Paramètres administratifs** | Coordonnées de l’entreprise, valeurs des nouvelles offres, préférences, validation et confirmation avant enregistrement | Fonction `Settings` dans [AdminExtraScreens.tsx](../../mobile/src/features/employer/screens/AdminExtraScreens.tsx) |

Les écrans **48 à 53 et 55 à 60**, confiés à Meryem, sont exclus de ce bilan personnel : estimations et offres, affectation, calendrier, détail mission, gestion des employés et des clients. Des boutons des sept écrans personnels peuvent y conduire ; cela ne leur attribue pas l’implémentation de ces destinations. Les fichiers regroupent parfois plusieurs écrans : l’attribution porte sur le périmètre ci-dessus, pas sur l’intégralité de chaque fichier actuel.

L’interface intégrée reprend le thème partagé : bleu `#1565C0`, turquoise `#00897B`, fond clair `#F8F9FA`, cartes blanches, titres Poppins et texte DM Sans. Le mode sombre et la préférence système proviennent du [ThemeProvider](../../mobile/src/theme/ThemeProvider.tsx) et des [tokens communs](../../mobile/src/theme/tokens.ts). Les noms de couleurs du module administration sont adaptés dans [employer/theme.ts](../../mobile/src/features/employer/theme.ts).

## Installer et ouvrir la démonstration sans backend

Prérequis : Git, Node.js et npm. Les dépendances mobiles sont fixées par `mobile/package-lock.json`. Installer celles de cette version avec `npm ci` ; une ancienne installation peut manquer les modules Expo ajoutés depuis la branche d’origine.

Depuis la racine du dépôt, dans PowerShell :

```powershell
Set-Location mobile
npm ci
$env:EXPO_PUBLIC_DATA_MODE = 'demo'
npm run web
```

Le réglage `demo` est indispensable pour fonctionner sans API. Dans [config.ts](../../mobile/src/services/api/config.ts), toute valeur différente de `demo`, y compris l’absence de variable, sélectionne le mode API. Autre possibilité : créer localement `mobile/.env` avec `EXPO_PUBLIC_DATA_MODE=demo`, puis redémarrer Expo après un changement de configuration.

Connexion de démonstration administrateur :

| Champ | Valeur fictive codée dans le simulateur |
| --- | --- |
| Courriel | `admin@magicpro.demo` |
| Mot de passe | `MagicPro!2026` |
| Code de vérification | `123456` |

Ces valeurs sont définies dans [mockAuthService.ts](../../mobile/src/features/auth/services/mockAuthService.ts). Le compte préchargé affiche le nom **Alex Démo** ; il ne représente pas l’identité de Khalid. Les comptes de démonstration ne sont pas des comptes MySQL.

Pour ouvrir le projet sur un téléphone avec un client Expo compatible SDK 57, depuis `mobile/` et avec la variable `demo` définie :

```powershell
npx expo start --lan
```

Scanner le QR affiché par Expo. Si le réseau local bloque la connexion, la commande `npx expo start --tunnel --go` propose un tunnel Metro. Cette documentation ne constitue pas un essai sur appareil.

## Mode API

Le mode API utilise le backend **Express/Prisma dans `backend/src/`**, avec MySQL ou MariaDB. Il ne bascule pas automatiquement vers les données fictives en cas d’erreur réseau. Pour le démarrage détaillé et les configurations d’équipe, consulter [INTEGRATION_API.md](../../INTEGRATION_API.md) et [BACKEND_COMPLETION.md](../../BACKEND_COMPLETION.md).

Depuis la racine du dépôt :

```powershell
Set-Location backend
npm ci
```

Créer ensuite `backend/.env` à partir de [backend/.env.example](../../backend/.env.example) et renseigner la connexion à une base de développement dédiée, la clé JWT et les variables nécessaires. Une fois la base accessible :

```powershell
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npm start
```

`GET http://localhost:3000/health` vérifie le serveur ; `/health/db` vérifie aussi l’accès à la base. La création initiale d’un administrateur peut utiliser `npx prisma db seed` après configuration de `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans l’environnement local. Utiliser ensuite les véritables informations de ce compte et les codes du backend, pas le code fixe de la démo.

Dans un autre terminal, depuis la racine du dépôt :

```powershell
Set-Location mobile
$env:EXPO_PUBLIC_DATA_MODE = 'api'
$env:EXPO_PUBLIC_API_URL = 'http://localhost:3000/api'
npm run web
```

Pour un téléphone, remplacer `localhost` par l’adresse du PC accessible depuis cet appareil dans `EXPO_PUBLIC_API_URL` et dans le `PUBLIC_API_URL` du backend. L’URL doit inclure `/api`. Le tunnel Expo transporte le bundle de l’application ; il ne rend pas le backend local accessible à lui seul. Les fichiers `.env` et les accès locaux restent hors du versionnement.

Les lectures et mutations administratives passent par [apiAdminService.ts](../../mobile/src/features/employer/services/apiAdminService.ts). [useAdminConnection.ts](../../mobile/src/features/employer/hooks/useAdminConnection.ts) charge les données API et les actualise toutes les quinze secondes. Le [RootNavigator](../../mobile/src/navigation/RootNavigator.tsx) dirige le rôle `ADMIN` vers l’espace employeur ; l’autorisation des opérations API dépend aussi du serveur.

## Persistance de la version intégrée

| Mode | Comportement dans le code actuel |
| --- | --- |
| Démo | [localWorkspace.ts](../../mobile/src/services/localWorkspace.ts) restaure et sauvegarde l’espace local, dont l’état administratif. Sur le web : `localStorage`, clé `magicpro-workspace-v1`. Sur mobile : fichier JSON dans le répertoire de documents de l’application. |
| API | Les données métier sont enregistrées sur le backend. Les brouillons locaux sont séparés par compte et URL d’API dans [api/drafts.ts](../../mobile/src/services/api/drafts.ts). |

La démo actuelle ne se limite donc plus à la mémoire d’une seule exécution, contrairement aux anciennes notes du projet. Une sauvegarde existante peut modifier les valeurs et les statuts visibles lors d’une nouvelle démonstration. La description de ce mécanisme repose ici sur la lecture du code et les tests automatisés ; sa reprise réelle sur iPhone n’a pas été vérifiée le 2 décembre.

## Vérifier le projet

Depuis `mobile/` :

```powershell
npm run check
```

Le contrôle TypeScript et les tests Vitest ont réussi sur `29c7e04` le **2 décembre 2026** : **168 tests réussis et 1 ignoré**, dans **21 fichiers réussis et 1 ignoré**. Il s’agit du total du projet mobile, pas de 168 tests personnels de Khalid. Les suites liées à son périmètre et les scénarios manuels non exécutés sont identifiés dans [VALIDATION.md](VALIDATION.md).

Les sept écrans sont présents dans la version intégrée, mais ce constat et les tests unitaires ne remplacent pas un parcours UI, un essai iPhone, une revue humaine ou l’acceptation de la story Jira. Cette livraison documentaire n’en atteste aucun.
