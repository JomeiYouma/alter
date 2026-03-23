// ============================================================
// SCROLL CTA — invite à scroller, style HUD cyberpunk
// ============================================================

import React from 'react';
import './css/ScrollCTA.css';

/**
 * @param {{ visible: boolean, onClick: function }} props
 */
export default function ScrollCTA({ visible, onClick }) {
  return (
    <button
      className={`scta ${visible ? 'scta--visible' : 'scta--hidden'}`}
      onClick={onClick}
      aria-label="Découvrir l'exposition"
    >
      <span className="scta__label">Découvrez l'exposition temporaire</span>
      <div className="scta__chevrons" aria-hidden="true">
        <span className="scta__chevron">&#8249;</span>
        <span className="scta__chevron">&#8249;</span>
      </div>
    </button>
  );
}