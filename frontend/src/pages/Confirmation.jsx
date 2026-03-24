import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Confirmation.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

const LABEL_BILLET = {
  PLEIN_TARIF:         "Plein tarif",
  MOINS_18:            "Tarif -18 ans",
  DIX_HUIT_VINGTCINQ: "18–25 ans",
  HANDICAP:            "Tarif handicap",
};

// Formatte une date "YYYY-MM-DD" en "DD/MM/YYYY"
function formatDate(str) {
  if (!str) return str;
  const [y, m, d] = str.split("-");
  return `${d}/${m}/${y}`;
}

export default function Confirmation() {
  const [reservations, setReservations] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const res  = await fetch(`${API}/api/reservations`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        // Seulement les réservations actives, triées du plus récent au plus ancien
        const actives = data.reservations
          .filter(r => !r.annulation)
          .sort((a, b) => b.id - a.id);
        setReservations(actives);
      }
    } catch {
      console.error("Erreur chargement réservations");
    }
    setLoading(false);
  };

  const handleAnnuler = async (id) => {
    if (!window.confirm("Voulez-vous annuler cette réservation ?")) return;
    try {
      const res = await fetch(`${API}/api/reservations/cancel`, {
        method: "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });
      if (res.ok) fetchReservations();
    } catch {
      alert("Erreur lors de l'annulation.");
    }
  };

  // Regroupe les billets d'une réservation par type → { "PLEIN_TARIF": 2, ... }
  const groupBillets = (billets) => {
    if (!billets || billets.length === 0) return null;
    return billets.reduce((acc, b) => {
      acc[b.type_billet] = (acc[b.type_billet] || 0) + 1;
      return acc;
    }, {});
  };

  return (
    <>
      <Navbar />
      <main className="confirmation-main">
        <div className="confirmation-box">

          {/* ── En-tête succès ── */}
          <div className="confirmation-success">
            <div className="confirmation-success-icon">
              <i className="bi bi-check-lg"></i>
            </div>
            <h2>Réservation confirmée !</h2>
            <p className="confirmation-mail-info">
              <i className="bi bi-envelope"></i>{" "}
              Un email de confirmation avec le détail de votre commande vous a été envoyé.
            </p>
          </div>

          {loading ? (
            <p className="empty">Chargement…</p>
          ) : reservations.length === 0 ? (
            <p className="empty">Aucune réservation trouvée.</p>
          ) : (
            reservations.map((r) => {
              const billets = r.billets ? groupBillets(r.billets) : null;

              return (
                <div key={r.id} className="confirmation-row">

                  {/* ── Détail billet ── */}
                  <div className="confirmation-produit">
                    <div className="confirmation-img"></div>
                    <div className="confirmation-details">
                      <p className="confirmation-nom">ALTER — Exposition Akira</p>

                      {/* Types de billets réels */}
                      {billets ? (
                        <ul className="confirmation-billets-list">
                          {Object.entries(billets).map(([type, qte]) => (
                            <li key={type}>
                              {qte}× {LABEL_BILLET[type] ?? type.replace(/_/g, " ").toLowerCase()}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="confirmation-tarif">
                          {r.places} place{r.places > 1 ? "s" : ""}
                        </p>
                      )}

                      <p className="confirmation-prix">
                        {r.total_prix != null
                          ? `${parseFloat(r.total_prix).toFixed(2)} €`
                          : "0,00 €"}
                      </p>
                      <p className="confirmation-date">
                        <i className="bi bi-calendar3"></i> {formatDate(r.reservation_date)}
                      </p>
                      <p className="confirmation-time">
                        <i className="bi bi-clock"></i> {r.reservation_time}
                      </p>
                      <p className="confirmation-places">
                        <i className="bi bi-people"></i> {r.places} place{r.places > 1 ? "s" : ""}
                      </p>

                      <div className="confirmation-btns">
                        <button className="btn-telecharger">
                          <i className="bi bi-download"></i> Télécharger le billet
                        </button>
                        <button className="btn-annuler" onClick={() => handleAnnuler(r.id)}>
                          <i className="bi bi-x-circle"></i> Annuler ce billet
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ── Informations commande ── */}
                  <div className="confirmation-infos">
                    <h4>DÉTAIL DE LA COMMANDE</h4>
                    <div className="infos-row">
                      <span>Référence :</span>
                      <span className="infos-ref">#{String(r.id).padStart(6, "0")}</span>
                    </div>
                    <div className="infos-row">
                      <span>Date de réservation :</span>
                      <span>{formatDate(r.reservation_date)}</span>
                    </div>
                    <div className="infos-row">
                      <span>Créneau :</span>
                      <span>{r.reservation_time}</span>
                    </div>
                    <div className="infos-row">
                      <span>Places :</span>
                      <span>{r.places}</span>
                    </div>
                    <div className="infos-row infos-row-total">
                      <span>Montant :</span>
                      <span>
                        {r.total_prix != null
                          ? `${parseFloat(r.total_prix).toFixed(2)} €`
                          : "0,00 €"}
                      </span>
                    </div>
                  </div>

                </div>
              );
            })
          )}

          <div className="confirmation-footer-actions">
            <button className="btn-dark" onClick={() => window.location.href = "/"}>
              Retour à l'accueil
            </button>
            <button className="btn-dark" onClick={() => window.location.href = "/reservation/billets"}>
              <i className="bi bi-plus"></i> Nouvelle réservation
            </button>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}