# Tableau de bord

## À quoi il sert

Première page après la connexion (`/dashboard`). Deux vues :

- **Opérationnelle** : pilote, DE, RA, agent. Chiffres des réclamations, dénonciations et suggestions du
  périmètre de l'utilisateur, déjà filtrés par le serveur.
- **Informaticien** : habilitation H12. État des configurations, performance du serveur, journaux récents.
  Un pilote qui a H12 voit l'opérationnelle par défaut et l'informaticien sur `/dashboard/informaticien`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/pages/Dashboard.js` | Charge les données, prépare les chiffres, choisit la vue |
| `src/pages/TableauDeBord/VueOperationnelle.jsx` | Assemble la vue opérationnelle |
| `src/pages/TableauDeBord/VueInformaticien.jsx` | Assemble la vue informaticien |
| `src/pages/TableauDeBord/elementsVisuels.jsx` | Cartes, anneau, barres, en-tête (affichage seul) |
| `IndicateursOperationnels`, `GraphiquesOperationnels`, `RepartitionAgences`, `DossiersEnRetard`, `BandeauxPerimetre`, `AgenceChips` | Sections de la vue opérationnelle |
| `QuotaUtilisateurs`, `EtatConfiguration`, `PerformanceSysteme`, `JournauxRecents` | Sections de la vue informaticien |

## Flux

1. À l'ouverture : `DashboardApi` (`GET /auth/dashboard`) remplit le store `dashboard`.
2. Vue informaticien : en plus, `logs()` et `exportLogs()` (6 entrées les plus récentes) et
   `systemPerformance()` (`GET /report/system-performance`, bouton « Actualiser »).
3. Les cartes SLA (`Sla/SlaDashboardCards`) ne s'affichent que si le suivi des délais est actif.
4. Les listes de configuration (agences, postes, objets…) viennent du stockage du navigateur, écrit à la connexion.

## Affichage selon la largeur

Suivant les maquettes `gpr-dashboard-responsive.html` et `gpr-administration-responsive.html`.
Ruptures en largeur de fenêtre, avec les classes Tailwind `max-[…px]:`.

| Section | > 1200 px | ≤ 900 px | ≤ 600 px |
|---|---|---|---|
| Cartes chiffrées (opérationnel) | 3 colonnes | 2 colonnes | 1 colonne |
| Graphiques | 3 colonnes | 2 colonnes | 1 colonne |
| Répartition par agence | tableau | une carte par agence | cartes, groupes empilés |
| Dossiers en retard | 3 colonnes | 3 colonnes resserrées | 2 lignes par dossier |

Vue informaticien : cartes en 4 colonnes, 2 sous 1000 px, 1 sous 650 px.

Le menu latéral et le pied de page (`layouts/Haut.js`) ne sont pas concernés : ils servent à toutes les pages.

## Pièges connus

- Tailwind est configuré avec `important: true` : une classe l'emporte sur un `style={{…}}` en ligne.
  Le `padding` en ligne passé à `Card` est donc remplacé par celui de la classe (`p-5`, `p-4` sur téléphone).
- « Modules configurés » compte la liste complète des utilisateurs mémorisée, alors que la carte
  « Utilisateurs » ne compte que les comptes actifs (comportement conservé tel quel).
