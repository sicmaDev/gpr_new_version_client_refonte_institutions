# Pages d'enregistrement (réclamation, dénonciation, suggestion)

## À quoi elles servent

Saisie d'un nouveau dossier en plusieurs étapes, avec sauvegarde en brouillon :

- Réclamation (`/reclamations/enregistrement`) : Client, Informations, Pièces jointes, Récapitulatif.
- Dénonciation (`/denonciations/enregistrement`) : 3 étapes.
- Suggestion (`/suggestions/enregistrement`) : 4 étapes.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/pages/Reclamations/EnregistrerReclamation.js` (et équivalents Dénonciation, Suggestion) | Champs, validations, enregistrement, brouillons, SMS |
| `src/components/shared/WizardLayout.jsx` | Mise en page commune : assemble les morceaux ci-dessous, onglet Brouillons |
| `src/components/shared/wizard/WizardEnTete.jsx` | Titre, statut du brouillon, onglets « Nouveau dossier » / « Brouillons » |
| `src/components/shared/wizard/WizardEtapes.jsx` | Progression, étapes, aperçu |
| `src/components/shared/wizard/WizardActions.jsx` | Sauvegarder brouillon, Précédent, Suivant / Soumettre le dossier |

Les pages passent toujours les mêmes props à `WizardLayout` (titre, étapes, aperçu, actions, contenu des brouillons).

## Affichage selon la largeur

D'après la maquette validée `maquettes/enregistrement-reclamation-responsive.html` (locale). Principe : ne pas changer les
habitudes, seule la disposition s'adapte.

| Largeur | Affichage |
|---|---|
| > 1200 px | Colonne des étapes 280 px à gauche, comme avant |
| 900 – 1200 px | Colonne des étapes 240 px |
| ≤ 900 px | Étapes en ligne au-dessus du formulaire ; aperçu résumé en une ligne (« Voir ▾ ») |
| ≤ 600 px | Champs sur 1 colonne ; statut du brouillon en texte orange ; Précédent / Suivant côte à côte, « Sauvegarder brouillon » dessous ; récapitulatif : libellé au-dessus de la valeur |
| ≤ 420 px | « Brouillon » au lieu de « Brouillon en cours » |

- Champs : classes Materialize `col l6 m6 s12` (2 colonnes au-dessus de 600 px).
- Récapitulatif : chaque ligne porte la classe `wz-recap-ligne` ; la règle CSS est dans `WizardLayout.jsx`.

## Pièges connus

- `WizardLayout` est partagé : toute modification touche les trois pages, à tester ensemble (fiche R-003).
- Tailwind est en `important: true` : une classe l'emporte sur le `style` en ligne. Les propriétés qui changent selon
  la largeur sont donc dans des classes `max-[…px]:`, le reste en ligne.
- Sans le « preflight » de Tailwind, une bordure ajoutée par classe doit remettre les autres côtés à 0 (`border-0`
  puis `border-b`), sinon le navigateur affiche une bordure par défaut de 3 px.
