// ============================================================
// BARRE DE PROGRESSION — steps cartels avec remplissage animé
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import './css/ProgressBar.css';

/**
 * @param {{
 *   current:        number,   // index du cartel actuellement affiché
 *   target:         number,   // index du cartel vers lequel on ride
 *   total:          number,
 *   visible:        boolean,
 *   riding:         boolean,
 *   rideDurationMs: number
 * }} props
 *
 * Logique :
 *   - pendant le ride  : la barre [target] se remplit (via rAF)
 *   - cartel affiché   : les barres [0..current-1] sont --done, [current] est pleine
 *   - barres futures   : vides
 */
export default function ProgressBar({ current, target, total, visible, riding, rideDurationMs }) {
  const [fillPct, setFillPct] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);

    if (riding) {
      setFillPct(0);
      startRef.current = performance.now();

      const animate = (now) => {
        const pct = Math.min(((now - startRef.current) / rideDurationMs) * 100, 100);
        setFillPct(pct);
        if (pct < 100) rafRef.current = requestAnimationFrame(animate);
      };

      rafRef.current = requestAnimationFrame(animate);
    } else {
      // Ride terminé : barre pleine — elle deviendra --done quand current === target
      setFillPct(100);
    }

    return () => cancelAnimationFrame(rafRef.current);
  }, [riding]);

  if (!visible || total === 0) return null;

  return (
    <div className="pb" role="progressbar" aria-valuenow={current + 1} aria-valuemax={total}>
      <div className="pb__steps">
        {Array.from({ length: total }).map((_, i) => {
          // Barre déjà validée (cartel passé)
          const isDone = i < current;

          // Barre en cours d'animation (ride en cours vers target)
          const isAnimating = riding && i === target;

          // Barre du cartel actuellement affiché (ride terminé)
          const isCurrent = !riding && i === current;

          return (
            <div key={i} className="pb__step-wrap">
              {isDone && (
                <div className="pb__step pb__step--done" />
              )}
              {isAnimating && (
                <div className="pb__step pb__step--active">
                  <div className="pb__step-fill" style={{ width: `${fillPct}%` }} />
                </div>
              )}
              {isCurrent && (
                <div className="pb__step pb__step--done" />
              )}
              {!isDone && !isAnimating && !isCurrent && (
                <div className="pb__step pb__step--empty" />
              )}
            </div>
          );
        })}
      </div>
      <span className="pb__label">
        {String((riding ? target : current) + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
}