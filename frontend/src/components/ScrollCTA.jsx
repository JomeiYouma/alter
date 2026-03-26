// ============================================================
// SCROLL CTA — invite à scroller, style HUD cyberpunk
// ============================================================

import React from 'react';
import { useTranslation } from 'react-i18next';
import './css/ScrollCTA.css';

/**
 * @param {{ visible: boolean, onClick: function }} props
 */
export default function ScrollCTA({ visible, onClick }) {
  const { t } = useTranslation();
  return (
    <button
      className={`scta ${visible ? 'scta--visible' : 'scta--hidden'}`}
      onClick={onClick}
      aria-label={t('scroll_cta.aria_label', "Découvrir l'exposition")}
    >
      <span className="scta__label">{t('scroll_cta.label', "Découvrez l'exposition temporaire")}</span>
      <div className="scta__chevrons" aria-hidden="true">
        <span className="scta__chevron">&#8249;</span>
        <span className="scta__chevron">&#8249;</span>
      </div>
    </button>
  );
}