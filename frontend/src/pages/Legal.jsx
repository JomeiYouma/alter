import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Legal.css';

export default function Legal() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('legal.title_doc');
  }, [t]);

  return (
    <>
      <Helmet>
        <title>{t('legal.title_doc')}</title>
      </Helmet>

      <div className="dark-page">
        <Navbar />
      </div>

      <main className="legal-main">
        <div className="legal-container">
          <h1 className="legal-title">{t('legal.title')}</h1>
          
          <section className="legal-section">
            <h2>{t('legal.section1_title')}</h2>
            <p>{t('legal.section1_text1')}</p>
            <p className="legal-address">{t('legal.section1_text2')}</p>
            <p className="legal-siret">{t('legal.section1_text3')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('legal.section2_title')}</h2>
            <p>{t('legal.section2_text')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('legal.section3_title')}</h2>
            <p className="legal-address">{t('legal.section3_text')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('legal.section4_title')}</h2>
            <h3>{t('legal.section4_subtitle1')}</h3>
            <p>{t('legal.section4_text1')}</p>
            <p>{t('legal.section4_text2')}</p>
            <p>{t('legal.section4_text3')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('legal.section5_title')}</h2>
            <p>{t('legal.section5_text')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('legal.section6_title')}</h2>
            <p>{t('legal.section6_text')}</p>
          </section>

        </div>
      </main>

      <Footer />
    </>
  );
}
