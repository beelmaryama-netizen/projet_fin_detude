# SCRUM-16 — Parcours individuel de Maryem Belouaar

**Projet :** MagiquePro / DevConnect  
**Story Jira :** https://beelmaryama.atlassian.net/browse/SCRUM-16  
**Responsable :** Maryem Belouaar (compte Jira Maryama Beel)  
**Branche historique du travail mobile :** `feature/meryem-espace-employe`  
**Commit validé de la branche :** `c06916648ef1b43248a4dccfc47b411a9efb5c41`  
**Vérification historique :** https://github.com/beelmaryama-netizen/projet_fin_detude/actions/runs/39458295272

## Objectif et critères

Développer l'espace employé et les parcours d'administration : estimation, offres, missions, affectations, calendrier et gestion des employés/clients. Les critères détaillés sont consignés dans SCRUM-16 sur Jira. Les données de cette version de démonstration historique sont locales.

## Traçabilité des 8 étapes exigées par le cours 420-D10-AG

| Étape | Preuve disponible | Limite / à compléter |
|---|---|---|
| 1. Rédiger la story | Jira SCRUM-16, description et critères d'acceptation | Joindre capture datée et lisible |
| 2. Prendre la story | Historique Jira : passage « À faire » → « En cours » le 30 septembre 2026, attribué à Maryem | Capturer l'historique dans l'interface |
| 3. Créer la branche | `feature/meryem-espace-employe` et ses commits | Capture de la branche |
| 4. Développer / commits | Commits du 7 et 20 octobre, notamment interfaces employé et administration | Ajouter capture d'un diff significatif |
| 5. Tester | GitHub Actions, 10 fichiers de tests / 74 tests réussis sur le commit `c069166` | Faire un test manuel positif et un cas d'erreur sur la version réellement livrée |
| 6. Pull request | PR #2 fusionnée le 7 octobre pour l'ancienne interface utilisateur | **La PR #2 ne couvre pas la nouvelle extension employé/admin de SCRUM-16**. Documenter une PR pertinente pour cette extension |
| 7. Revue par un pair | Aucune revue humaine confirmée pour la branche historique | Solliciter et conserver une vraie revue, sans l'inventer |
| 8. Fusion / fermeture | SCRUM-16 est terminée dans Jira. L'intégration générale de parcours admin est documentée par PR #11, fusionnée le 10 novembre | La PR #11 n'est pas une preuve directe d'une PR personnelle de Maryem. Vérifier le scénario sur `main` et capturer le résultat |

## Risques de fusion

La comparaison GitHub du 2 décembre entre `main` et `feature/meryem-espace-employe` montre **33 commits d'avance et 49 de retard** avec **158 fichiers dans le diff**. Le contenu mêle des travaux de plusieurs personnes. Une fusion directe de cette ancienne branche dans `main` risquerait d'écraser les changements récents de l'équipe.

**Décision :** ne pas fusionner directement cette branche historique. La présente PR ne contient **que de la documentation de traçabilité**, basée sur la version `main` actuelle. Elle ne revendique ni intégration de code mobile nouveau ni revue humaine.

## Liens utiles

- [Story SCRUM-16](https://beelmaryama.atlassian.net/browse/SCRUM-16)
- [Branche historique](https://github.com/beelmaryama-netizen/projet_fin_detude/tree/feature/meryem-espace-employe)
- [Historique des commits](https://github.com/beelmaryama-netizen/projet_fin_detude/commits/feature/meryem-espace-employe/)
- [Contrôle automatisé réussi](https://github.com/beelmaryama-netizen/projet_fin_detude/actions/runs/39458295272)
- [PR #2, ancienne interface utilisateur](https://github.com/beelmaryama-netizen/projet_fin_detude/pull/2)
- [PR #11, intégration collective de l'administration](https://github.com/beelmaryama-netizen/projet_fin_detude/pull/11)

**État :** dossier documentaire préparé pour revue. Les captures manuelles, la revue humaine et la vérification finale sur la version livrée restent à documenter.
