import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Informations.css';

export default function Informations() {
  const { t } = useTranslation();
  useEffect(() => { document.title = t('informations.title_doc', "Informations - ALTER"); }, [t]);

  return (
    <>
      <div className="dark-page">
        <Navbar />
      </div>

      {/* â”€â”€ Hero â”€â”€ */}
      <section className="info-hero">
        <h1 className="info-hero-title">ALTER</h1>
        <p className="info-hero-expo">{t('informations.hero_subtitle', "EXPOSITION ALTER : Akira")}</p>
        <p className="info-hero-desc">
          {t('informations.hero_desc', "Explorez l'univers cyberpunk à travers des expositions d'art contemporain.")}
        </p>
        <a href="/reservation/billets" className="info-hero-btn">{t('informations.decouvrir', "DÉCOUVRIR")}</a>
      </section>

      {/* â”€â”€ Contenu principal â”€â”€ */}
      <main className="info-main">

        {/* Glows décoratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        <h2 className="info-section-title">
          <span className="red">{t('informations.section_title_1', "INFORMATIONS")}</span> {t('informations.section_title_2', "PRATIQUES")}
        </h2>

        {/* Ã€ propos */}
        <div className="info-card">
          <h3 className="info-card-title">
            <i className="bi bi-info-circle-fill red"></i> {t('informations.about_title', "Ã€ PROPOS DE L'EXPOSITION")}
          </h3>
          <p className="info-card-body">
            {t('informations.about_desc', "Plongez au cœur d'un univers cyberpunk dystopique oÃ¹ l'art contemporain rencontre la vision futuriste d'Akira. Cette exposition immersive vous transporte dans un Néo-Tokyo alternatif, explorant les thèmes de la rébellion, de la technologie et de l'humanité à travers les œuvres d'artistes audacieux. Découvrez comment les artistes contemporains réinterprètent l'esthétique iconique du manga culte, créant un dialogue unique entre passé, présent et futur. Une expérience visuelle intense qui questionne notre rapport à la modernité et aux mutations urbaines.")}
          </p>
        </div>

        {/* Infos pratiques + Horaires */}
        <div className="info-grid-2">
          <div className="info-card">
            <h3 className="info-card-title">
              <i className="bi bi-gear-fill red"></i> {t('informations.pratiques_title', "INFORMATIONS PRATIQUES")}
            </h3>
            <ul className="info-list">
              <li>
                <i className="bi bi-translate"></i>
                <div>
                  <span className="info-list-label">{t('informations.lang_label', "LANGUE")}</span>
                  <span className="info-list-val">{t('informations.lang_val', "Français / Anglais")}</span>
                </div>
              </li>
              <li>
                <i className="bi bi-clock"></i>
                <div>
                  <span className="info-list-label">{t('informations.duree_label', "DURÉE MOYENNE")}</span>
                  <span className="info-list-val">{t('informations.duree_val', "60 minutes")}</span>
                </div>
              </li>
              <li>
                <i className="bi bi-wifi"></i>
                <div>
                  <span className="info-list-label">{t('informations.wifi_label', "WIFI")}</span>
                  <span className="info-list-val">{t('informations.wifi_val', "Disponible")}</span>
                </div>
              </li>
              <li>
                <i className="bi bi-person-wheelchair"></i>
                <div>
                  <span className="info-list-label">{t('informations.acc_label', "ACCESSIBILITÉ")}</span>
                  <span className="info-list-val">{t('informations.acc_val', "Entrée aux personnes en situation de handicap")}</span>
                </div>
              </li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-card-title">
              <i className="bi bi-calendar3 red"></i> {t('informations.horaires_title', "HORAIRES D'OUVERTURE")}
            </h3>
            <div className="info-horaires">
              <div className="info-horaire-row">
                <span className="info-horaire-jour">{t('informations.semaine', "DU LUNDI AU SAMEDI")}</span>
                <span className="info-horaire-heure">{t('informations.semaine_heures', "10:00 à 18:00")}</span>
              </div>
              <div className="info-horaire-row">
                <span className="info-horaire-jour">{t('informations.dimanche', "DIMANCHE")}</span>
                <span className="info-horaire-heure">{t('informations.dimanche_heures', "10:00 à 17:00")}</span>
              </div>
              <p className="info-horaire-note red-text">
                {t('informations.horaires_note', "Dernière entrée 30 minutes avant la fermeture")}
              </p>
            </div>
          </div>
        </div>

        {/* Tarifs */}
        <div className="info-card">
          <h3 className="info-card-title">
            <i className="bi bi-tag-fill red"></i> {t('informations.tarifs_title', "TARIFS")}
          </h3>
          <div className="info-tarifs-grid">
            <div className="info-tarif-row">
              <span>{t('informations.plein_tarif', "Plein tarif")}</span>
              <span className="red">{t('informations.prix_plein', "15,00 €")}</span>
            </div>
            <div className="info-tarif-row">
              <span>{t('informations.tarif_mineur', "Tarif -18 ans*")}</span>
              <span className="red">{t('informations.gratuit', "0,00 €")}</span>
            </div>
            <div className="info-tarif-row">
              <span>{t('informations.tarif_25', "Tarif 18-25 ans*")}</span>
              <span className="red">{t('informations.gratuit', "0,00 €")}</span>
            </div>
            <div className="info-tarif-row">
              <span>{t('informations.tarif_handicap', "Tarif handicap*")}</span>
              <span className="red">{t('informations.gratuit', "0,00 €")}</span>
            </div>
          </div>
          <p className="info-tarif-note">
            {t('informations.tarif_note', "* Le tarif réduit est accordé sur présentation d'un justificatif en cours de validité.")}
          </p>
        </div>

        {/* Accès */}
        <div className="info-card">
          <h3 className="info-card-title">
            <i className="bi bi-geo-alt-fill red"></i> {t('informations.acces_title', "ACCÃˆS Ã€ L'EXPOSITION")}
          </h3>
          <div className="info-acces">
            <div className="info-acces-adresse">
              <p className="info-acces-nom">{t('informations.acces_nom', "AKIRA EXPO Gallery")}</p>
              <p className="info-acces-rue">{t('informations.acces_rue', "42 Rue des Arts, Paris 75000 Paris")}</p>
            </div>
            <div className="info-transports">
              <p className="info-transport-label">{t('informations.transports_label', "TRANSPORTS")}</p>
              <div className="info-transport-grid">
                <div className="info-transport-item">
                  <span className="transport-badge rer">RER A</span>
                  <span>{t('informations.rer', 'Arrêt "Néo-Tokyo Station"')}</span>
                </div>
                <div className="info-transport-item">
                  <span className="transport-badge bus">BUS</span>
                  <span>{t('informations.bus', 'Lignes 111 · 222 · 555, arrêt "Akira Gallery"')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="info-cta">
          <a href="/reservation/billets" className="info-cta-btn">{t('informations.reserver', "RÉSERVER MA VISITE")}</a>
        </div>

      </main>

      <Footer />
    </>
  );
}
