// ============================================================
// CARTEL OVERLAY — style HUD cyberpunk + animation boot
// ============================================================

import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './css/CartelOverlay.css';
import NavButton from './NavButton';

/**
 * @param {{ cartel: object, visible: boolean, index: number, total: number }} props
 */
export default function CartelOverlay({ cartel, visible, index, total, onPrev, onNext, isLast }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    clearTimeout(timerRef.current);

    if (visible) {
      // Phase 1 : boot (scan line + border glitch)
      el.classList.remove('co--hidden', 'co--visible');
      el.classList.add('co--booting');

      // Phase 2 : après 600ms, révélation du contenu
      timerRef.current = setTimeout(() => {
        el.classList.remove('co--booting');
        el.classList.add('co--visible');
      }, 620);

    } else {
      el.classList.remove('co--booting', 'co--visible');
      el.classList.add('co--hidden');
    }

    return () => clearTimeout(timerRef.current);
  }, [visible, cartel]); // re-déclenche le boot à chaque changement de cartel

  if (!cartel) return null;

  return (
    <div className={`co-wrapper ${visible ? 'co-wrapper--visible' : 'co-wrapper--hidden'}`}>
      <div ref={ref} className="co co--hidden" aria-live="polite">

        {/* Scan line — animée pendant le boot */}
      <div className="co__scanline" aria-hidden="true" />

      {/* Header HUD */}
      <div className="co__header">
        <div className="co__play-icon" />
        <p className="co__label">{t('cartel_overlay.transmission', "Transmission")}</p>
        <span className="co__index">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>

      {/* Image */}
      <div className="co__image-wrap">
        <img
          key={cartel.id}
          src={cartel.image}
          alt={cartel.imageAlt}
          className="co__image"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>

      {/* Texte */}
      <div className="co__text-wrap">
        <h2 className="co__title">{cartel.title}</h2>
        <div className="co__title-underline" />
        <p className="co__body">{cartel.body}</p>
      </div>

      {/* Footer */}
      <div className="co__footer">
        <div className="co__footer-line" />
        <div className="co__footer-dot" />
      </div>

      </div>

      <div className="co-nav">
        <NavButton direction="prev" visible={true} isLast={false} onClick={onPrev} />
        <NavButton direction="next" visible={true} isLast={isLast} onClick={onNext} />
      </div>

    </div>
  );
}