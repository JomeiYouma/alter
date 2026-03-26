// ============================================================
// PAGE HOME
// ============================================================

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import MotorcycleScene from '../components/3d/MotorcycleScene';
import Navbar from '../components/Navbar';
import CartelOverlay from '../components/CartelOverlay';
import ProgressBar from '../components/ProgressBar';
import ScrollCTA from '../components/ScrollCTA';
import NavButton from '../components/NavButton';
import { SceneEvents } from '../components/3d/engine/sceneEvents';
import { cartels } from '../data/cartels';

import logoAlter from '../assets/img/sanscercleblanc.png';

import './css/Home.css';

const RIDE_DURATION_MS = 2800;
const CARTEL_DELAY_MS = 400;
const BOOT_DURATION_MS = 620;

const SEQ = {
  IDLE: 'idle',
  RIDING: 'riding',
  TRANSITIONING: 'transitioning',
  BOOTING: 'booting',
  CARTEL: 'cartel',
  DONE: 'done',
};

export default function Home() {
  const { t } = useTranslation();
  const [seq, setSeq] = useState(SEQ.IDLE);
  const [cartelIndex, setCartelIndex] = useState(0);
  const [cartelVisible, setCartelVisible] = useState(false);
  const [showScrollCTA, setShowScrollCTA] = useState(true);
  const [showProgress, setShowProgress] = useState(false);
  const [isRiding, setIsRiding] = useState(false);
  const [rideTarget, setRideTarget] = useState(0);

  const seqRef = useRef(SEQ.IDLE);
  const rideTimerRef = useRef(null);
  const bootTimerRef = useRef(null);

  const setSeqBoth = useCallback((s) => { seqRef.current = s; setSeq(s); }, []);

  const isLocked = () => [
    SEQ.TRANSITIONING,
    SEQ.RIDING,
    SEQ.BOOTING,
  ].includes(seqRef.current);

  useEffect(() => {
    SceneEvents.reset();
    document.title = t('home.title_doc', "L'Exposition - ALTER");
  }, [t]);

  const startRide = useCallback((targetIndex) => {
    clearTimeout(rideTimerRef.current);
    clearTimeout(bootTimerRef.current);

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
        setSeqBoth(SEQ.BOOTING);

        bootTimerRef.current = setTimeout(() => {
          setSeqBoth(SEQ.CARTEL);
        }, BOOT_DURATION_MS);

      }, CARTEL_DELAY_MS);
    }, RIDE_DURATION_MS);
  }, [setSeqBoth]);

  const showCartel = useCallback((index) => {
    clearTimeout(bootTimerRef.current);

    setCartelVisible(false);
    setRideTarget(index);
    setSeqBoth(SEQ.TRANSITIONING);

    setTimeout(() => {
      setCartelIndex(index);
      setCartelVisible(true);
      setSeqBoth(SEQ.BOOTING);

      bootTimerRef.current = setTimeout(() => {
        setSeqBoth(SEQ.CARTEL);
      }, BOOT_DURATION_MS);
    }, 300);
  }, [setSeqBoth]);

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
        clearTimeout(bootTimerRef.current);
        setTimeout(() => {
          SceneEvents.goTo('a');
          setSeqBoth(SEQ.IDLE);
          setShowScrollCTA(true);
          setShowProgress(false);
          setCartelIndex(0);
          setRideTarget(0);
        }, 300);
        return;
      }
      startRide(next);
    }
  }, [cartelIndex, startRide, setSeqBoth]);

  const goPrev = useCallback(() => {
    if (isLocked()) return;
    if (seqRef.current !== SEQ.CARTEL) return;

    const prev = cartelIndex - 1;

    if (prev < 0) {
      setCartelVisible(false);
      setIsRiding(false);
      clearTimeout(bootTimerRef.current);
      setTimeout(() => {
        SceneEvents.goTo('a');
        setSeqBoth(SEQ.IDLE);
        setShowScrollCTA(true);
        setShowProgress(false);
        setCartelIndex(0);
        setRideTarget(0);
      }, 300);
      return;
    }

    showCartel(prev);
  }, [cartelIndex, setSeqBoth, showCartel]);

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

  useEffect(() => () => {
    clearTimeout(rideTimerRef.current);
    clearTimeout(bootTimerRef.current);
    SceneEvents.reset();
  }, []);

  const isIdle = seq === SEQ.IDLE;
  const isCartel = seq === SEQ.CARTEL || seq === SEQ.BOOTING;
  const isLastCartel = cartelIndex === cartels.length - 1;

  return (
    <div className="home">

      <MotorcycleScene />

      <div className="home__navbar">
        <Navbar />
      </div>

      <ProgressBar
        target={rideTarget}
        total={cartels.length}
        visible={showProgress}
        riding={isRiding}
        rideDurationMs={RIDE_DURATION_MS}
        onStepClick={(index) => {
          if (!isRiding && index === cartelIndex) return;
          if (isRiding) {
            clearTimeout(rideTimerRef.current);
            SceneEvents.stop();
            setIsRiding(false);
          }
          showCartel(index);
        }}
      />

      <CartelOverlay
        cartel={cartels[cartelIndex]}
        visible={cartelVisible}
        index={cartelIndex}
        total={cartels.length}
        onPrev={goPrev}
        onNext={goNext}
        isLast={isLastCartel}
      />

      {isIdle && (
        <div className="home__hero">

          {/* Logo seul dans son wrapper */}
          <div className="home__logo-wrap">
            <img
              src={logoAlter}
              alt="ALTER"
              className="home__title-img"
              draggable={false}
            />
          </div>

          {/* Tagline + infos expo en flux normal sous le logo */}
          <div className="home__text-block">
            <p className="home__tagline">
              {t('home.tagline', "Comment dÃ©crire une sociÃ©tÃ© en observant sa technologie ?")}
            </p>
            <p className="home__expo-info">
              <span className="home__expo-name">{t('home.expo_name', "Exposition Akira")}</span>
              <span className="home__expo-sep">Â·</span>
              {t('home.date', "Ã€ partir du 25 mars")}
              <span className="home__expo-sep">Â·</span>
              {t('home.time', "Tous les jours Â· 9hâ€“19h")}
            </p>
          </div>

          <div className="home__cta-buttons">
            <Link to="/reservation/billets" className="btn-reserve">
              {t('home.reserver', "RÃ‰SERVER MA VISITE")}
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
