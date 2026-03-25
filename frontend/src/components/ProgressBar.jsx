import React, { useEffect, useRef, useState } from 'react';
import { cartels } from '../data/cartels';
import './css/ProgressBar.css';

/**
 * La ProgressBar ne connaît que target et riding.
 * Elle ne reçoit PAS current — le cartel affiché ne la concerne pas.
 *
 * Logique :
 *   riding=true  → barre [target] s'anime de 0 à 100
 *   riding=false → barre [target] reste à 100 (--done visuellement via fillPct=100)
 *   i < target   → --done (rouge fixe)
 *   i > target   → --empty
 */
export default function ProgressBar({ target, total, visible, riding, rideDurationMs, onStepClick }) {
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
      setFillPct(100);
    }

    return () => cancelAnimationFrame(rafRef.current);
  }, [riding, target]);

  if (!visible || total === 0) return null;

  return (
    <div className="pb" role="progressbar" aria-valuenow={target + 1} aria-valuemax={total}>
      <div className="pb__steps">
        {Array.from({ length: total }).map((_, i) => {
          if (i < target) {
            return (
              <div key={i} className="pb__step-wrap" onClick={() => onStepClick?.(i)}>
                <span className="pb__step-title">{cartels[i]?.title}</span>
                <div className="pb__step pb__step--done" />
              </div>
            );
          }
          if (i === target) {
            return (
              <div key={i} className="pb__step-wrap" onClick={() => onStepClick?.(i)}>
                <span className="pb__step-title active">{cartels[i]?.title}</span>
                <div className="pb__step pb__step--active">
                  <div className="pb__step-fill" style={{ width: `${fillPct}%` }} />
                </div>
              </div>
            );
          }
          return (
            <div key={i} className="pb__step-wrap" onClick={() => onStepClick?.(i)}>
              <span className="pb__step-title">{cartels[i]?.title}</span>
              <div className="pb__step pb__step--empty" />
            </div>
          );
        })}
      </div>
      <span className="pb__label">
        {String(target + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
}