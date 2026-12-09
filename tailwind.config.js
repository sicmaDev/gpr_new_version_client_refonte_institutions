const plugin = require('tailwindcss/plugin');

// Seuils d'écran nommés (responsive). Utilisation : className="p-6 tablette:p-4 telephone:p-3".
// Déclarés du plus grand au plus petit : à seuils égaux, la classe du plus petit écran l'emporte.
// Ne pas écrire de max-[...] dans le code : Tailwind placerait ces règles après celles-ci, et elles
// l'emporteraient sur tablette: / telephone:. Pour un nouveau seuil, l'ajouter ici, à sa place dans l'ordre.
// Les mêmes valeurs servent dans les sx de MUI (« @media (max-width: 600px) ») et dans useMediaQuery.
const SEUILS = [
  ['sous-1200', 1200], // petits ordinateurs portables (traitement, assistant d'enregistrement, tableau de bord)
  ['sous-1000', 1000], // grille de la vue informaticien du tableau de bord
  ['tablette', 900],   // tablette (= breakpoint md de MUI)
  ['sous-650', 650],   // grille de la vue informaticien du tableau de bord
  ['telephone', 600],  // téléphone (= breakpoint sm de MUI)
  ['sous-420', 420],   // très petits téléphones (en-tête de l'assistant d'enregistrement)
];

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  // !important sur chaque utilitaire pour passer au-dessus de Materialize/vendor CSS
  important: true,
  corePlugins: {
    // preflight désactivé pour ne pas casser les styles Materialize existants
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e6f0f7',
          100: '#cce1ef',
          500: '#005081',
          600: '#004070',
          700: '#003060',
        },
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      SEUILS.forEach(([nom, largeur]) => addVariant(nom, `@media (max-width: ${largeur}px)`));
    }),
  ],
};
