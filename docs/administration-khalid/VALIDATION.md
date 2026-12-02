# Validation — Administration de Khalid

**Version examinée :** `main` au commit `29c7e04ce18753cd33ad99dc41c1128f1e2bb208`. **Date :** 2 décembre 2026. **Périmètre personnel :** écrans 45, 46, 47, 54, 61, 62 et 63, décrits dans [README.md](README.md).

## Contrôle automatisé exécuté

La commande suivante a été exécutée depuis `mobile/`, dans le checkout de livraison fondé sur cette version intégrée :

```powershell
npm run check
```

Le script de [mobile/package.json](../../mobile/package.json) lance successivement `tsc --noEmit` et `vitest run`. Le [journal original du 2 décembre](tests-main-2-decembre.txt), également conservé dans le dossier de preuves individuel, consigne :

```text
TypeScript : tsc --noEmit, terminé sans erreur
Test Files  21 passed | 1 skipped (22)
Tests       168 passed | 1 skipped (169)
```

Le test ignoré est le scénario d’intégration API dans [live.integration.test.ts](../../mobile/src/services/api/live.integration.test.ts), conditionné par `MAGICPRO_LIVE_TEST=1`. Son absence d’exécution signifie que cette commande ne démontre pas un échange complet avec le backend, une base active ou un appareil réel. Aucun résultat de test backend ni d’export Expo supplémentaire n’est revendiqué dans cette vérification du 2 décembre.

Les **168 tests réussis concernent tout le projet mobile**. Ils ne doivent pas être présentés comme 168 tests écrits par Khalid ou portant uniquement sur ses sept écrans.

## Couverture automatisée utile au périmètre

| Suite exécutée dans `npm run check` | Ce qu’elle vérifie | Limite pour la démonstration personnelle |
| --- | --- | --- |
| [adminAnalytics.test.ts](../../mobile/src/features/employer/services/adminAnalytics.test.ts) | Comptage des envois d’offres, dates et statuts des missions planifiées, bornes semaine/mois, changements d’année et cohérence entre indicateurs et listes calculées | Ne clique pas sur les cartes du tableau de bord |
| [employerAnalytics.test.ts](../../mobile/src/features/employer/services/employerAnalytics.test.ts) | Périodes calendaires, exclusions temporelles, variations et regroupements des données | Ne valide pas l’affichage ni les gestes du sélecteur de période |
| [mockEmployerService.test.ts](../../mobile/src/features/employer/services/mockEmployerService.test.ts) | Filtres des demandes, regroupements de statuts, dates de démonstration et isolation des données renvoyées | Ne saisit pas de texte dans la recherche UI et n’ouvre pas de fenêtre de détail |
| [adminStore.test.ts](../../mobile/src/features/employer/store/adminStore.test.ts) | Règles du store administratif, cycle des dossiers, normalisation des paramètres et isolation entre identités | Couvre aussi des fonctions d’équipe hors du périmètre personnel ; aucun test dédié au champ de nom de service vide dans l’UI |
| [localWorkspace.test.ts](../../mobile/src/services/localWorkspace.test.ts) et [drafts.test.ts](../../mobile/src/services/api/drafts.test.ts) | Comportements de sauvegarde/restauration locale et de brouillons selon les cas de ces suites | Ne constituent pas une preuve de reprise sur un iPhone physique |

Pour relancer seulement les quatre suites du module employeur, depuis `mobile/` :

```powershell
npx vitest run src/features/employer/services/adminAnalytics.test.ts src/features/employer/services/employerAnalytics.test.ts src/features/employer/services/mockEmployerService.test.ts src/features/employer/store/adminStore.test.ts
```

Cette commande ciblée est reproductible ; son résultat séparé n’est pas présenté comme une nouvelle exécution dans le présent document.

## Tests manuels : non exécutés sur `main` le 2 décembre

**T1 à T6 n’ont pas été exécutés aujourd’hui sur cette version de `main`.** Le contrôle Chrome a été abandonné à la demande de l’utilisateur. La lecture des composants a permis de définir les scénarios ci-dessous ; elle ne permet pas de les marquer « réussis ». Les résultats attendus sont des critères de vérification, pas des observations.

Préparation commune : démarrer avec `EXPO_PUBLIC_DATA_MODE=demo`, se connecter au compte administrateur fictif du [guide](README.md), et relever les valeurs initiales de l’espace local. Une sauvegarde existante peut avoir modifié les statuts ou les compteurs. Les éventuelles mutations concernent uniquement ces données fictives.

| Test | Critère Jira concerné | Manipulation proposée et résultat attendu | Statut au 2 décembre |
| --- | --- | --- | --- |
| **T1 — Indicateurs** | **CA1 :** tableau de bord avec quatre indicateurs et périodes semaine/mois | Ouvrir le tableau de bord ; vérifier Nouvelles demandes, En analyse, Offres envoyées et Missions planifiées. Passer de « Cette semaine » à « Ce mois-ci », puis ouvrir un indicateur. La période et les dossiers calculés doivent être cohérents avec le compteur affiché. | **NON EXÉCUTÉ** |
| **T2 — Statuts et recherche** | **CA2 :** statuts visibles, recherche et filtres | Ouvrir « Demandes des clients ». Essayer « Toutes », « Nouvelles », « À traiter », « En attente » et « Confirmées ». Rechercher un client fictif présent dans les données. Les cartes restantes doivent correspondre à la recherche et au filtre, avec un badge de statut lisible. | **NON EXÉCUTÉ** |
| **T3 — Recherche sans résultat** | **CA2 :** état vide et retour à la liste | Saisir `zz_sans_demande_2026`. Attendre zéro carte et « Aucune demande pour cette recherche. ». Appuyer sur « Afficher toutes les demandes » ; la recherche et les filtres doivent être réinitialisés et la liste redevenir accessible. | **NON EXÉCUTÉ** |
| **T4 — Détail et analyse** | **CA3 :** détail d’une demande et actions accessibles | Sur une demande Nouvelle, ouvrir « Voir la demande ». Vérifier client, prestation, dates, lieu et besoin ; lancer « Commencer l’analyse ». Le statut doit devenir « En analyse ». Fermer le détail et vérifier le retour à la liste cohérente. Les liens vers estimation, offre, client ou mission sont des accès aux autres parcours ; leur réalisation n’est pas attribuée à Khalid. | **NON EXÉCUTÉ** |
| **T5 — Saisie invalide d’un service** | **CA3 :** action de gestion et refus explicite d’une saisie invalide | Ouvrir « Catalogue des services », modifier un service fictif, vider « Nom du service », puis enregistrer. Attendre l’erreur citée ci-dessous et aucune modification du service enregistré. Annuler pour conserver la valeur initiale. | **NON EXÉCUTÉ** |
| **T6 — Navigation et adaptation mobile** | **CA4 :** espace adapté au rôle administrateur et aux petites largeurs | En navigateur à 390 px puis 320 px, parcourir tableau de bord, demandes et détail, toutes les missions, catalogue, rapports et paramètres. Vérifier titres, retours, défilement vertical et accès aux actions sans débordement horizontal de la page. Le défilement horizontal prévu des filtres est acceptable. Contrôler que la navigation reste celle de l’administrateur. | **NON EXÉCUTÉ** |

Erreur prévue pour T5 en mode démo, définie dans [adminStore.ts](../../mobile/src/features/employer/store/adminStore.ts) :

> Renseignez un nom de service de 1 à 100 caractères et une description de 1 000 caractères maximum.

L’appel du formulaire passe par [apiAdminService.ts](../../mobile/src/features/employer/services/apiAdminService.ts) : en démo, il délègue au store ; en mode API, il utilise le serveur, dont les messages de validation peuvent différer. Ce scénario ne prouve donc pas, à lui seul, la validation serveur.

## Portée des preuves et état de livraison

- **Établi par exécution :** contrôle TypeScript et suite Vitest du projet mobile, avec 168 réussites et un test d’intégration API ignoré.
- **Établi par lecture du code :** présence des sept écrans, routes et composants, thème partagé, choix explicite démo/API et mécanismes de persistance décrits dans le guide.
- **Non établi par cette vérification :** résultats T1–T6, qualité visuelle en navigateur, fonctionnement sur iPhone ou Android réel, flux API complet et persistance constatée sur appareil.
- **Collaboration :** l’UI originale de Khalid et l’intégration réalisée par Yosri dans la [PR #11](https://github.com/beelmaryama-netizen/projet_fin_detude/pull/11) sont distinguées. Aucune approbation de revue humaine n’est attestée par ce document.
- **Jira :** ce document ne clôture pas SCRUM-17 et ne prétend pas que ses critères d’acceptation ont tous été validés manuellement.
