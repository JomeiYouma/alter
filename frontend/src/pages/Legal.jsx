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

          {/* Section 1 — Éditeur */}
          <section className="legal-section">
            <h2>{t('legal.section1_title')}</h2>
            <p>{t('legal.section1_text1')}</p>
            <p className="legal-address">{t('legal.section1_text2')}</p>
            <p className="legal-siret">{t('legal.section1_text3')}</p>
            <p>{t('legal.section1_text4')}</p>
            <p>{t('legal.section1_text5')}</p>
          </section>

          {/* Section 2 — DPO */}
          <section className="legal-section">
            <h2>{t('legal.section2_title')}</h2>
            <p><strong>{t('legal.section2_name')}</strong></p>
            <p className="legal-address">{t('legal.section2_address')}</p>
            <p>
              <a className="legal-link" href="mailto:protectiondesdonnees-dpo@univ-eiffel.fr">
                protectiondesdonnees-dpo@univ-eiffel.fr
              </a>
            </p>
          </section>

          {/* Section 3 — Hébergeur */}
          <section className="legal-section">
            <h2>{t('legal.section3_title')}</h2>
            <p>{t('legal.section3_text1')}</p>
            <p className="legal-address">{t('legal.section3_text2')}</p>
            <p>{t('legal.section3_text3')}</p>
          </section>

          {/* Section 4 — Équipe */}
          <section className="legal-section">
            <h2>{t('legal.section4_title')}</h2>
            <p>{t('legal.section4_intro')}</p>
            <ul className="legal-team">
              <li><span className="legal-name">Raphaël</span> — {t('legal.team_raphael')}</li>
              <li><span className="legal-name">Suhita</span> — {t('legal.team_suhita')}</li>
              <li><span className="legal-name">Kelly</span> — {t('legal.team_kelly')}</li>
              <li><span className="legal-name">Paul</span> — {t('legal.team_paul')}</li>
              <li><span className="legal-name">Adam</span> — {t('legal.team_adam')}</li>
              <li><span className="legal-name">Nino</span> — {t('legal.team_nino')}</li>
              <li><span className="legal-name">Yan</span> — {t('legal.team_yan')}</li>


            </ul>
          </section>

          {/* Section 5 — Présentation du projet */}
          <section className="legal-section">
            <h2>{t('legal.section5_title')}</h2>
            <p>{t('legal.section5_text')}</p>
          </section>

          {/* Section 6 — Médias */}
          <section className="legal-section">
            <h2>{t('legal.section6_title')}</h2>
            <p>{t('legal.section6_text1')}</p>
            <p>{t('legal.section6_text2')}</p>
          </section>

          {/* Section 7 — Politique de confidentialité */}
          <section className="legal-section">
            <h2>{t('legal.section7_title')}</h2>
            <h3>{t('legal.section7_collecte_title')}</h3>
            <p>{t('legal.section7_collecte')}</p>
            <h3>{t('legal.section7_utilisation_title')}</h3>
            <p>{t('legal.section7_utilisation')}</p>
            <h3>{t('legal.section7_partage_title')}</h3>
            <p>{t('legal.section7_partage')}</p>
            <h3>{t('legal.section7_conservation_title')}</h3>
            <p>{t('legal.section7_conservation')}</p>
            <h3>{t('legal.section7_droits_title')}</h3>
            <p>{t('legal.section7_droits')}</p>
          </section>

          {/* Section 8 — Sécurité */}
          <section className="legal-section">
            <h2>{t('legal.section8_title')}</h2>
            <p>{t('legal.section8_text1')}</p>
            <p>{t('legal.section8_text2')}</p>
            <p>{t('legal.section8_text3')}</p>
          </section>

          {/* Section 9 — Engagement éthique */}
          <section className="legal-section">
            <h2>{t('legal.section9_title')}</h2>
            <p>{t('legal.section9_text1')}</p>
            <p>{t('legal.section9_text2')}</p>
          </section>

        </div>
      </main>

      <Footer />
    </>
  );
}