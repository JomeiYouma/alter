import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Informations.css';

export default function Informations() {
  useEffect(() => { document.title = "Informations - ALTER"; }, []);

  return (
    <>
      <div className="dark-page">
        <Navbar />
      </div>

      {/* ── Hero ── */}
      <section className="info-hero">
        <h1 className="info-hero-title">ALTER</h1>
        <p className="info-hero-expo">EXPOSITION ALTER : Akira</p>
        <p className="info-hero-desc">
          Explorez l'univers cyberpunk à travers des expositions d'art contemporain.
        </p>
        <a href="/reservation" className="info-hero-btn">DÉCOUVRIR</a>
      </section>

      {/* ── Contenu principal ── */}
      <main className="info-main">

        {/* Glows décoratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        <h2 className="info-section-title">
          <span className="red">INFORMATIONS</span> PRATIQUES
        </h2>

        {/* À propos */}
        <div className="info-card">
          <h3 className="info-card-title">
            <i className="bi bi-info-circle-fill red"></i> À PROPOS DE L'EXPOSITION
          </h3>
          <p className="info-card-body">
            Plongez au cœur d'un univers cyberpunk dystopique où l'art contemporain rencontre la vision futuriste d'Akira. Cette
            exposition immersive vous transporte dans un Néo-Tokyo alternatif, explorant les thèmes de la rébellion, de la
            technologie et de l'humanité à travers les œuvres d'artistes audacieux. Découvrez comment les artistes
            contemporains réinterprètent l'esthétique iconique du manga culte, créant un dialogue unique entre passé, présent et
            futur. Une expérience visuelle intense qui questionne notre rapport à la modernité et aux mutations urbaines.
          </p>
        </div>

        {/* Infos pratiques + Horaires */}
        <div className="info-grid-2">
          <div className="info-card">
            <h3 className="info-card-title">
              <i className="bi bi-gear-fill red"></i> INFORMATIONS PRATIQUES
            </h3>
            <ul className="info-list">
              <li>
                <i className="bi bi-translate"></i>
                <div>
                  <span className="info-list-label">LANGUE</span>
                  <span className="info-list-val">Français / Anglais</span>
                </div>
              </li>
              <li>
                <i className="bi bi-clock"></i>
                <div>
                  <span className="info-list-label">DURÉE MOYENNE</span>
                  <span className="info-list-val">60 minutes</span>
                </div>
              </li>
              <li>
                <i className="bi bi-wifi"></i>
                <div>
                  <span className="info-list-label">WIFI</span>
                  <span className="info-list-val">Disponible</span>
                </div>
              </li>
              <li>
                <i className="bi bi-person-wheelchair"></i>
                <div>
                  <span className="info-list-label">ACCESSIBILITÉ</span>
                  <span className="info-list-val">Entrée aux personnes en situation de handicap</span>
                </div>
              </li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-card-title">
              <i className="bi bi-calendar3 red"></i> HORAIRES D'OUVERTURE
            </h3>
            <div className="info-horaires">
              <div className="info-horaire-row">
                <span className="info-horaire-jour">DU LUNDI AU SAMEDI</span>
                <span className="info-horaire-heure">10:00 à 18:00</span>
              </div>
              <div className="info-horaire-row">
                <span className="info-horaire-jour">DIMANCHE</span>
                <span className="info-horaire-heure">10:00 à 17:00</span>
              </div>
              <p className="info-horaire-note red-text">
                Dernière entrée 30 minutes avant la fermeture
              </p>
            </div>
          </div>
        </div>

        {/* Tarifs */}
        <div className="info-card">
          <h3 className="info-card-title">
            <i className="bi bi-tag-fill red"></i> TARIFS
          </h3>
          <div className="info-tarifs-grid">
            <div className="info-tarif-row">
              <span>Plein tarif</span>
              <span className="red">15,00 €</span>
            </div>
            <div className="info-tarif-row">
              <span>Tarif -18 ans*</span>
              <span className="red">0,00 €</span>
            </div>
            <div className="info-tarif-row">
              <span>Tarif 18-25 ans*</span>
              <span className="red">0,00 €</span>
            </div>
            <div className="info-tarif-row">
              <span>Tarif handicap*</span>
              <span className="red">0,00 €</span>
            </div>
          </div>
          <p className="info-tarif-note">
            * Le tarif réduit est accordé sur présentation d'un justificatif en cours de validité.
          </p>
        </div>

        {/* Accès */}
        <div className="info-card">
          <h3 className="info-card-title">
            <i className="bi bi-geo-alt-fill red"></i> ACCÈS À L'EXPOSITION
          </h3>
          <div className="info-acces">
            <div className="info-acces-adresse">
              <p className="info-acces-nom">AKIRA EXPO Gallery</p>
              <p className="info-acces-rue">42 Rue des Arts, Paris 75000 Paris</p>
            </div>
            <div className="info-transports">
              <p className="info-transport-label">TRANSPORTS</p>
              <div className="info-transport-grid">
                <div className="info-transport-item">
                  <span className="transport-badge rer">RER A</span>
                  <span>Arrêt "Néo-Tokyo Station"</span>
                </div>
                <div className="info-transport-item">
                  <span className="transport-badge bus">BUS</span>
                  <span>Lignes 111 · 222 · 555, arrêt "Akira Gallery"</span>
                </div>
              </div>
            </div>
          </div>
        </div>



        {/* CTA */}
        <div className="info-cta">
          <a href="/reservation" className="info-cta-btn">RÉSERVER MA VISITE</a>
        </div>

      </main>

      <Footer />
    </>
  );
}