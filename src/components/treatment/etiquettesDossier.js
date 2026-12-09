// Couleurs (fond, texte) et libellés des statuts et des gravités affichés dans l'en-tête d'un dossier.
export const STATUS_MAP = {
  SAVED:             ['#e0f2fe', '#0369a1', 'A traiter'],
  TEMP_SAVED:        ['#ede9fe', '#6d28d9', 'Sauvegardée'],
  AFFECTED:          ['#fef9c3', '#854d0e', 'Affectée'],
  TO_APPROUVED:      ['#fef3c7', '#92400e', 'À approuver'],
  DESAPPROUVED:      ['#fee2e2', '#991b1b', 'Désapprouvée'],
  TREAT:             ['#dcfce7', '#166534', 'En traitement'],
  SATISFIED:         ['#dcfce7', '#166534', 'Satisfait'],
  CLASSED:           ['#f3e8ff', '#6b21a8', 'Classée'],
  UNSATISFIED:       ['#fee2e2', '#991b1b', 'Non satisfait'],
  PARTIAL_SATISFIED: ['#fef3c7', '#92400e', 'Part. satisfait'],
  LITIGATION:        ['#fef3c7', '#b45309', 'Contentieux'],
};

export const GRAVITY_MAP = {
  MINEUR: ['#dcfce7', '#166534', 'Mineur'],
  MOYEN:  ['#fef9c3', '#854d0e', 'Moyen'],
  GRAVE:  ['#fee2e2', '#991b1b', 'Grave'],
};
