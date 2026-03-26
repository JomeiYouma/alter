import { useState, useEffect } from "react";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Confirmation.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

function formatDate(str) {
  if (!str) return str;
  const [y, m, d] = str.split("-");
  return `${d}/${m}/${y}`;
}

function groupBillets(billets) {
  if (!billets || billets.length === 0) return null;
  return billets.reduce((acc, b) => {
    acc[b.type_billet] = (acc[b.type_billet] || 0) + 1;
    return acc;
  }, {});
}

function getLabelBillet(t) {
  return {
    PLEIN_TARIF:         t('informations.plein_tarif'),
    MOINS_18:            t('informations.tarif_mineur'),
    DIX_HUIT_VINGTCINQ:  t('informations.tarif_25'),
    HANDICAP:            t('informations.tarif_handicap'),
  };
}

export default function Confirmation() {
  const { t } = useTranslation();
  const [reservations, setReservations] = useState([]);
  const [commandes,    setCommandes]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [emailSimule,  setEmailSimule]  = useState(false);

  useEffect(() => {
    document.title = t('confirmation.title_doc');
  }, [t]);

  const token   = localStorage.getItem("token");
  const isGuest = !token;

  useEffect(() => {
    setEmailSimule(localStorage.getItem("email_confirmation_simulee") === "1");
    localStorage.removeItem("email_confirmation_simulee");

    if (isGuest) { setLoading(false); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [resaRes, cmdRes] = await Promise.all([
        fetch(`${API}/api/reservations`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/api/commandes`,    { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (resaRes.ok) {
        const data = await resaRes.json();
        const actives = (data.reservations || [])
          .filter(r => !r.annulation)
          .sort((a, b) => b.id - a.id);
        setReservations(actives);
      }

      if (cmdRes.ok) {
        const data = await cmdRes.json();
        setCommandes((data.commandes || []).sort((a, b) => b.id - a.id));
      }
    } catch {
      console.error("Erreur chargement confirmation");
    }
    setLoading(false);
  };

  const handleAnnuler = async (id) => {
    if (!window.confirm(t('confirmation.confirm_cancel'))) return;
    try {
      const res = await fetch(`${API}/api/reservations/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id }),
      });
      if (res.ok) fetchAll();
    } catch {
      alert(t('confirmation.error_cancel'));
    }
  };

  const hasContent = reservations.length > 0 || commandes.length > 0;
  const LABEL_BILLET = getLabelBillet(t);

  return (
    <>
      <Helmet>
        <title>{t('confirmation.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="confirmation-main">
        <div className="confirmation-box">

          {/* â”€â”€ En-tÃªte succÃ¨s â”€â”€ */}
          <div className="confirmation-success">
            <div className="confirmation-success-icon">
              <i className="bi bi-check-lg"></i>
            </div>
            <h2>{t('confirmation.success_title')}</h2>
            <p className="confirmation-mail-info">
              <i className="bi bi-envelope"></i>{" "}
              {emailSimule
                ? t('confirmation.email_simulated')
                : t('confirmation.no_email_sent')}
            </p>
          </div>

          {/* â”€â”€ Cas invitÃ© â”€â”€ */}
          {isGuest ? (
            <div className="confirmation-guest">
              <i className="bi bi-person-circle"></i>
              <p>
                {t('confirmation.guest_order_notice')}
              </p>
              <p className="confirmation-guest-sub">
                {t('confirmation.guest_create_account')}
              </p>
              <div className="confirmation-guest-actions">
                <button className="btn-dark" onClick={() => window.location.href = '/register'}>
                  {t('auth.register_button')}
                </button>
              </div>
            </div>
          ) : loading ? (
            <p className="empty">{t('confirmation.loading')}</p>
          ) : !hasContent ? (
            <p className="empty">{t('confirmation.empty')}</p>
          ) : (
            <>
              {/* â”€â”€ Billets â”€â”€ */}
              {reservations.length > 0 && (
                <section className="confirmation-section">
                  <h3 className="confirmation-section-title">
                    <i className="bi bi-ticket-perforated"></i> {t('confirmation.tickets')}
                  </h3>
                  {reservations.map((r) => {
                    const billets = r.billets ? groupBillets(r.billets) : null;
                    return (
                      <div key={r.id} className="confirmation-row">
                        <div className="confirmation-produit">
                          <div className="confirmation-img"></div>
                          <div className="confirmation-details">
                            <p className="confirmation-nom">{t('confirmation.expo_name')}</p>

                            {billets ? (
                              <ul className="confirmation-billets-list">
                                {Object.entries(billets).map(([type, qte]) => (
                                  <li key={type}>
                                    {qte}Ã— {LABEL_BILLET[type] ?? type.replace(/_/g, " ").toLowerCase()}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="confirmation-tarif">{r.places} {r.places > 1 ? t('confirmation.places') : t('confirmation.place')}</p>
                            )}

                            <p className="confirmation-prix">
                              {r.total_prix != null ? `${parseFloat(r.total_prix).toFixed(2)} â‚¬` : "0,00 â‚¬"}
                            </p>
                            <p className="confirmation-date">
                              <i className="bi bi-calendar3"></i> {formatDate(r.reservation_date)}
                            </p>
                            <p className="confirmation-time">
                              <i className="bi bi-clock"></i> {r.reservation_time}
                            </p>
                            <p className="confirmation-places">
                              <i className="bi bi-people"></i> {r.places} {r.places > 1 ? t('confirmation.places') : t('confirmation.place')}
                            </p>

                            <div className="confirmation-btns">
                              <button className="btn-annuler" onClick={() => handleAnnuler(r.id)}>
                                <i className="bi bi-x-circle"></i> {t('confirmation.cancel_ticket')}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="confirmation-infos">
                          <h4>{t('confirmation.detail')}</h4>
                          <div className="infos-row">
                            <span>{t('confirmation.reference')}</span>
                            <span className="infos-ref">#{String(r.id).padStart(6, "0")}</span>
                          </div>
                          <div className="infos-row">
                            <span>{t('confirmation.date_label')}</span>
                            <span>{formatDate(r.reservation_date)}</span>
                          </div>
                          <div className="infos-row">
                            <span>{t('confirmation.slot_label')}</span>
                            <span>{r.reservation_time}</span>
                          </div>
                          <div className="infos-row">
                            <span>{t('confirmation.places_label')}</span>
                            <span>{r.places}</span>
                          </div>
                          <div className="infos-row infos-row-total">
                            <span>{t('confirmation.amount_label')}</span>
                            <span>
                              {r.total_prix != null ? `${parseFloat(r.total_prix).toFixed(2)} â‚¬` : "0,00 â‚¬"}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}

              {/* â”€â”€ Commandes boutique â”€â”€ */}
              {commandes.length > 0 && (
                <section className="confirmation-section">
                  <h3 className="confirmation-section-title">
                    <i className="bi bi-bag"></i> {t('confirmation.orders')}
                  </h3>
                  {commandes.map((c) => (
                    <div key={c.id} className="confirmation-row">
                      <div className="confirmation-produit">
                        <div className="confirmation-img"></div>
                        <div className="confirmation-details">
                          <p className="confirmation-nom">{t('confirmation.shop_name')}</p>
                          {c.items && c.items.length > 0 && (
                            <ul className="confirmation-billets-list">
                              {c.items.map((item) => (
                                <li key={item.id}>
                                  {item.quantite}Ã— {item.nom}
                                  <span style={{ color: '#888', marginLeft: '6px' }}>
                                    ({parseFloat(item.prix_unitaire).toFixed(2)} {t('confirmation.unit')})
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                          <p className="confirmation-prix">
                            {parseFloat(c.total_prix).toFixed(2)} â‚¬
                          </p>
                        </div>
                      </div>

                      <div className="confirmation-infos">
                        <h4>{t('confirmation.detail')}</h4>
                        <div className="infos-row">
                          <span>{t('confirmation.reference')}</span>
                          <span className="infos-ref">#{String(c.id).padStart(6, "0")}</span>
                        </div>
                        <div className="infos-row">
                          <span>{t('confirmation.status_label')}</span>
                          <span>{c.statut}</span>
                        </div>
                        <div className="infos-row infos-row-total">
                          <span>{t('confirmation.amount_label')}</span>
                          <span>{parseFloat(c.total_prix).toFixed(2)} â‚¬</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}

          <div className="confirmation-footer-actions">
            <button className="btn-dark" onClick={() => window.location.href = "/"}>
              {t('confirmation.back_home')}
            </button>
            {!isGuest && (
              <button className="btn-dark" onClick={() => window.location.href = "/reservation/billets"}>
                <i className="bi bi-plus"></i> {t('confirmation.new_reservation')}
              </button>
            )}
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
