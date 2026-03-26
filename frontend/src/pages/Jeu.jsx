// ============================================================
// PAGE JEU â€” /jeu
// ============================================================

import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ShooterGame from '../components/shooter/ShooterGame';
import './css/Jeu.css';

export default function Jeu() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('jeu.title_doc');
  }, [t]);

  return (
    <div className="jeu-page">
      <Helmet>
        <title>{t('jeu.title_doc')}</title>
      </Helmet>
      <Navbar />

      <main className="jeu-main">
        <div className="jeu-header">
          <p className="jeu-label">{t('jeu.label')}</p>
          <h1 className="jeu-title">{t('jeu.title')}</h1>
          <p className="jeu-description">
            {t('jeu.description')}
          </p>
        </div>

        <div className="jeu-canvas-wrap">
          <ShooterGame width={900} height={540} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
