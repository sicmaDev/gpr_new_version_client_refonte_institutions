import React from 'react';
import { APP_OWNER, APP_OWNER_WEBSITE } from '../Utils/globals';

// Pied de page commun aux versions bureau et téléphone.
// Placé sous le contenu dans une colonne de la hauteur de la fenêtre : il reste en bas sans cacher la fin des pages.
const PiedDePage = ({ message }) => (
  <footer
    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 max-[600px]:justify-center max-[600px]:text-center"
    style={{ flexShrink: 0, padding: '10px 24px', background: '#ffffff', borderTop: '1px solid #e2e8f0' }}
  >
    <span style={{ fontSize: 11, color: '#64748b' }}>
      &copy; {new Date().getFullYear()}{' '}
      <a href={APP_OWNER_WEBSITE} target="_blank" rel="noreferrer" style={{ color: '#0786df', textDecoration: 'none' }}>{APP_OWNER}</a>
      {' '}Tous droits réservés.
    </span>
    {message !== undefined && (
      <span style={{ fontSize: 11, color: '#EF4444', fontWeight: 600 }}>{message}</span>
    )}
  </footer>
);

export default PiedDePage;
