// ============================================================
// NAV BUTTON — flèche navigation discrète (suivant / précédent)
// ============================================================

import React from 'react';
import './css/NavButton.css';

/**
 * @param {{ direction: 'next'|'prev', onClick: function, visible: boolean, isLast: boolean }} props
 */
export default function NavButton({ direction, onClick, visible, isLast }) {
  if (!visible) return null;

  const isNext = direction === 'next';

  return (
    <button
      className={`navbtn navbtn--${direction}`}
      onClick={onClick}
      aria-label={isNext ? 'Cartel suivant' : 'Cartel précédent'}
    >
      {isNext
        ? (isLast ? '→ Réserver' : '→')
        : '←'
      }
    </button>
  );
}
