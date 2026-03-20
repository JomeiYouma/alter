// ============================================================
// PAGE HOME
// ============================================================

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';

import MotorcycleScene from '../components/3d/MotorcycleScene';
import Navbar from '../components/Navbar';
import CartelOverlay from '../components/CartelOverlay';
import ProgressBar from '../components/ProgressBar';
import ScrollCTA from '../components/ScrollCTA';
import NavButton from '../components/NavButton';
import { SceneEvents } from '../components/3d/engine/sceneEvents';
import { cartels } from '../data/cartels';

import './css/Home.css';

const RIDE_DURATION_MS = 2800;
const CARTEL_DELAY_MS = 400;

const SEQ = {
  IDLE: 'idle',
  RIDING: 'riding',
  CARTEL: 'cartel',
  TRANSITIONING: 'transitioning',
  DONE: 'done',
};

export default function Home() {
  const [seq, setSeq] = useState(SEQ.IDLE);
  const [cartelIndex, setCartelIndex] = useState(0);
  const [cartelVisible, setCartelVisible] = useState(false);
  const [showScrollCTA, setShowScrollCTA] = useState(true);
  const [showProgress, setShowProgress] = useState(false);
  const [isRiding, setIsRiding] = useState(false);
  const [rideTarget, setRideTarget] = useState(0);

  const seqRef = useRef(SEQ.IDLE);
  const rideTimerRef = useRef(null);

  const setSeqBoth = useCallback((s) => { seqRef.current = s; setSeq(s); }, []);
  const isLocked = () =>
    seqRef.current === SEQ.TRANSITIONING ||
    seqRef.current === SEQ.RIDING;

  // ── Reset scène au montage du composant ───────────────────────────────────
  // Garantit caméra A + route arrêtée, même si on revient d'une autre page

  useEffect(() => {
    SceneEvents.reset();
  }, []);

  // ── Ride (goNext) ─────────────────────────────────────────────────────────

  const startRide = useCallback((targetIndex) => {
    clearTimeout(rideTimerRef.current);

    setSeqBoth(SEQ.TRANSITIONING);
    setCartelVisible(false);
    setShowScrollCTA(false);
    setShowProgress(true);
    setIsRiding(true);
    setRideTarget(targetIndex);

    SceneEvents.start();
    setSeqBoth(SEQ.RIDING);

    rideTimerRef.current = setTimeout(() => {
      SceneEvents.stop();
      setIsRiding(false);
      setSeqBoth(SEQ.TRANSITIONING);

      setTimeout(() => {
        setCartelIndex(targetIndex);
        setCartelVisible(true);
        setSeqBoth(SEQ.CARTEL);
      }, CARTEL_DELAY_MS);
    }, RIDE_DURATION_MS);
  }, [setSeqBoth]);

  // ── goNext — toujours avec ride ───────────────────────────────────────────

  const goNext = useCallback(() => {
    if (isLocked()) return;

    if (seqRef.current === SEQ.IDLE) {
      startRide(0);
      return;
    }

    if (seqRef.current === SEQ.CARTEL) {
      const next = cartelIndex + 1;
      if (next >= cartels.length) {
        setCartelVisible(false);
        setSeqBoth(SEQ.DONE);
        return;
      }
      startRide(next);
    }
  }, [cartelIndex, startRide, setSeqBoth]);

  // ── goPrev — swap direct, sans ride ──────────────────────────────────────

  const goPrev = useCallback(() => {
    if (isLocked()) return;

    // Depuis DONE : revenir au dernier cartel directement
    if (seqRef.current === SEQ.DONE) {
      setCartelIndex(cartels.length - 1);
      setCartelVisible(true);
      setSeqBoth(SEQ.CARTEL);
      return;
    }

    if (seqRef.current !== SEQ.CARTEL) return;

    const prev = cartelIndex - 1;

    if (prev < 0) {
      // Retour IDLE — caméra A, pas de ride
      setCartelVisible(false);
      setIsRiding(false);
      setTimeout(() => {
        SceneEvents.goTo('a');
        setSeqBoth(SEQ.IDLE);
        setShowScrollCTA(true);
        setShowProgress(false);
        setCartelIndex(0);
      }, 300);
      return;
    }

    // Swap direct : fade-out → swap → boot du nouveau cartel
    setCartelVisible(false);
    setTimeout(() => {
      setCartelIndex(prev);
      setCartelVisible(true);
    }, 300);
  }, [cartelIndex, setSeqBoth]);

  // ── Inputs ────────────────────────────────────────────────────────────────

  useEffect(() => {
    let lastWheel = 0;
    const COOLDOWN = 900;

    const onWheel = (e) => {
      if (isLocked()) return;
      const now = Date.now();
      if (now - lastWheel < COOLDOWN) return;
      lastWheel = now;
      if (e.deltaY > 0) goNext(); else goPrev();
    };

    const onKey = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') goPrev();
    };

    let touchStartY = 0;
    const onTouchStart = (e) => { touchStartY = e.touches[0].clientY; };
    const onTouchEnd = (e) => {
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 40) return;
      if (dy > 0) goNext(); else goPrev();
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [goNext, goPrev]);

  // ── Cleanup ───────────────────────────────────────────────────────────────

  useEffect(() => () => {
    clearTimeout(rideTimerRef.current);
    // Stopper la scène si on quitte la page en plein ride
    SceneEvents.reset();
  }, []);

  // ── Rendu ─────────────────────────────────────────────────────────────────

  const isIdle = seq === SEQ.IDLE;
  const isCartel = seq === SEQ.CARTEL;
  const isDone = seq === SEQ.DONE;
  const isLastCartel = cartelIndex === cartels.length - 1;
  const showCTABlock = isIdle || isDone;

  return (
    <div className="home">

      <MotorcycleScene />

      <div className="home__navbar">
        <Navbar />
      </div>

      <ProgressBar
        current={cartelIndex}
        target={rideTarget}
        total={cartels.length}
        visible={showProgress}
        riding={isRiding}
        rideDurationMs={RIDE_DURATION_MS}
      />

      <CartelOverlay
        cartel={cartels[cartelIndex]}
        visible={cartelVisible}
        index={cartelIndex}
        total={cartels.length}
      />

      {(isCartel || isDone) && (
        <NavButton
          direction="prev"
          visible={true}
          isLast={false}
          onClick={goPrev}
        />
      )}
      {isCartel && (
        <NavButton
          direction="next"
          visible={true}
          isLast={isLastCartel}
          onClick={goNext}
        />
      )}

      {showCTABlock && (
        <div className="home__cta-wrap">
          {isIdle && (
            <p className="home__tagline">
              Comment décrire une société en observant sa technologie
            </p>
          )}
          <div className="home__cta-buttons">
            <Link to="/reservation" className="home__btn home__btn--primary">
              Réserver un Billet
            </Link>
            <Link to="/legal" className="home__btn home__btn--secondary">
              Mentions Légales
            </Link>
          </div>
        </div>
      )}

      <ScrollCTA
        visible={showScrollCTA && isIdle}
        onClick={goNext}
      />

    </div>
  );
}