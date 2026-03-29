import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/NotFound.css';

export default function NotFound() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const glitchRef = useRef(null);

  useEffect(() => {
    // Glitch aléatoire sur le "404"
    const interval = setInterval(() => {
      if (glitchRef.current) {
        glitchRef.current.classList.add('glitch-active');
        setTimeout(() => {
          glitchRef.current?.classList.remove('glitch-active');
        }, 200);
      }
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Helmet>
        <title>404 — Page introuvable | ALTER</title>
      </Helmet>
      <div className="dark-page">
        <Navbar />
      </div>

      <main className="notfound-main">
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        {/* Lignes de scan animées */}
        <div className="scanlines" aria-hidden="true"></div>

        <div className="notfound-content">

          {/* Bloc 404 glitch */}
          <div className="notfound-code-block">
            <span className="notfound-label">ERREUR</span>
            <h1 className="notfound-code" ref={glitchRef} data-text="404">
              404
            </h1>
            <div className="notfound-redline"></div>
          </div>

          {/* Message */}
          <div className="notfound-message">
            <h2 className="notfound-title">PAGE INTROUVABLE</h2>
            <p className="notfound-desc">
              Cette page n'existe pas ou a été déplacée.<br />
              Retourne à l'exposition.
            </p>
          </div>

          {/* Actions */}
          <div className="notfound-actions">
            <button className="notfound-btn-primary" onClick={() => navigate('/')}>
              <i className="bi bi-house"></i> Accueil
            </button>
            <button className="notfound-btn-secondary" onClick={() => navigate(-1)}>
              <i className="bi bi-arrow-left"></i> Retour
            </button>
          </div>

          {/* Liens rapides */}
          <div className="notfound-links">
            <span className="notfound-links-label">PAGES DISPONIBLES</span>
            <div className="notfound-links-list">
              <button onClick={() => navigate('/boutique')}>Boutique</button>
              <span className="notfound-sep">—</span>
              <button onClick={() => navigate('/reservation-billets')}>Billets</button>
              <span className="notfound-sep">—</span>
              <button onClick={() => navigate('/informations')}>Informations</button>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}
