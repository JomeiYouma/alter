import { useState, useEffect } from "react";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Paiement.css';
import { API_BASE_URL } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

function itemTotal(item) {
  if (item.type === 'produit') return parseFloat(item.prix) * (item.quantite || 1);
  return parseFloat(item.prix);
}

function itemQte(item) {
  if (item.type === 'produit') return item.quantite || 1;
  return item.places || 1;
}

export default function Paiement() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [erreur,  setErreur]  = useState("");

  useEffect(() => {
    document.title = t('paiement.title_doc');
  }, [t]);

  const getLABEL_BILLET = () => ({
    PLEIN_TARIF:         t('informations.plein_tarif'),
    MOINS_18:            t('informations.tarif_mineur'),
    DIX_HUIT_VINGTCINQ:  t('informations.tarif_25'),
    HANDICAP:            t('informations.tarif_handicap'),
  });

  const panier = JSON.parse(localStorage.getItem("panier") || "[]");
  const total  = panier.reduce((acc, item) => acc + itemTotal(item), 0);

  const handleConfirmer = async () => {
    const token      = localStorage.getItem("token");
    const guestEmail = localStorage.getItem("guest_email");

    if (!token && !guestEmail) {
      window.location.href = "/login";
      return;
    }
    if (panier.length === 0) { setErreur(t('paiement.error_empty')); return; }

    setLoading(true);
    setErreur("");

    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      // â”€â”€ 1. Billets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const billetItems = panier.filter(item => item.type !== 'produit');
      for (const item of billetItems) {
        const res = await fetch(`${API}/api/reservations`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            places:      item.places,
            date:        item.date,
            time:        item.time,
            billets:     item.billets ?? [],
            guest_email: !token ? guestEmail : undefined,
            send_email:  false,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErreur(translateError(data.error, t) || t('paiement.error_reservation'));
          setLoading(false);
          return;
        }
      }

      // â”€â”€ 2. Produits â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const produitItems = panier.filter(item => item.type === 'produit');
      if (produitItems.length > 0) {
        const res = await fetch(`${API}/api/commandes`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            items: produitItems.map(item => ({
              id:       item.id,
              quantite: item.quantite || 1,
            })),
            guest_email: !token ? guestEmail : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErreur(translateError(data.error, t) || t('paiement.error_order'));
          setLoading(false);
          return;
        }
      }

      // â”€â”€ 3. Nettoyage & redirection â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      localStorage.removeItem("panier");
      localStorage.removeItem("guest_email");
      localStorage.setItem("email_confirmation_simulee", "1");
      window.dispatchEvent(new Event("panierUpdated"));
      window.location.href = "/confirmation";

    } catch {
      setErreur(t('paiement.error_server'));
      setLoading(false);
    }
  };

  const LABEL_BILLET = getLABEL_BILLET();

  return (
    <>
      <Helmet>
        <title>{t('paiement.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="paiement-main">
        <div className="paiement-box">

          <h2>{t('paiement.recap_title')}</h2>
          <p className="paiement-info-text">
            {t('paiement.info_text')}
          </p>

          <div className="paiement-recap">
            {panier.length === 0 ? (
              <p className="empty">{t('paiement.error_empty')}</p>
            ) : (
              panier.map(item => (
                <div key={item.id} className="paiement-row">
                  <div className="paiement-produit">
                    <img className="paiement-img" src={item.image || "/default.png"} alt={item.nom || "Produit"} style={{ objectFit: 'cover' }} />
                    <div className="paiement-info">
                      <p className="paiement-nom">{item.nom}</p>

                      {item.type !== 'produit' && item.date && (
                        <p className="paiement-detail">
                          <i className="bi bi-calendar3"></i> {item.date} à {item.time}
                        </p>
                      )}

                      <p className="paiement-detail">
                        <i className={item.type === 'produit' ? "bi bi-box" : "bi bi-people"}></i>
                        {item.type === 'produit'
                          ? ` ${itemQte(item)} ${itemQte(item) > 1 ? t('panier.articles') : t('panier.article')}`
                          : ` ${itemQte(item)} ${itemQte(item) > 1 ? t('panier.places') : t('panier.place')}`
                        }
                      </p>

                      {item.billets && item.billets.length > 0 && (
                        <ul className="paiement-billets">
                          {Object.entries(
                            item.billets.reduce((acc, b) => {
                              acc[b.type_billet] = (acc[b.type_billet] || 0) + 1;
                              return acc;
                            }, {})
                          ).map(([type, qte]) => (
                            <li key={type}>
                              {qte}&times; {LABEL_BILLET[type] ?? type.replace(/_/g, " ").toLowerCase()}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                  <span className="paiement-prix">{itemTotal(item).toFixed(2)} €</span>
                </div>
              ))
            )}

            <div className="paiement-total">
              <span>Total</span>
              <span>{total.toFixed(2)} €</span>
            </div>
          </div>

          {erreur && <p className="paiement-erreur">{erreur}</p>}

          <div className="paiement-actions">
            <button className="btn-dark" onClick={() => window.location.href = "/panier"}>
              <i className="bi bi-arrow-left"></i> {t('paiement.recap_title')}
            </button>
            <button
              className="btn-green"
              onClick={handleConfirmer}
              disabled={loading || panier.length === 0}
            >
              {loading
                ? t('paiement.processing')
                : `${t('paiement.confirm_button')} — ${total.toFixed(2)} €`}
            </button>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
