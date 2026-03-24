import { useState } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Paiement.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

// Mapping des types de billets vers un label lisible
const LABEL_BILLET = {
  PLEIN_TARIF:          "Plein tarif",
  MOINS_18:             "Tarif -18 ans",
  DIX_HUIT_VINGTCINQ:  "18–25 ans",
  HANDICAP:             "Tarif handicap",
};

export default function Paiement() {
  const [loading, setLoading] = useState(false);
  const [erreur,  setErreur]  = useState("");

  const panier = JSON.parse(localStorage.getItem("panier") || "[]");
  const total  = panier.reduce((acc, item) => acc + item.prix * (item.places || 1), 0);

  const handleConfirmer = async () => {
    const token = localStorage.getItem("token");
    if (!token)              { window.location.href = "/login"; return; }
    if (panier.length === 0) { setErreur("Votre panier est vide."); return; }

    setLoading(true);
    setErreur("");

    try {
      for (const item of panier) {
        const res = await fetch(`${API}/api/reservations`, {
          method: "POST",
          headers: {
            "Content-Type":  "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            places:  item.places,
            date:    item.date,
            time:    item.time,
            billets: item.billets ?? [],
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          setErreur(data.error || "Erreur lors de la réservation.");
          setLoading(false);
          return;
        }
      }

      localStorage.removeItem("panier");
      window.dispatchEvent(new Event("panierUpdated"));
      window.location.href = "/confirmation";

    } catch {
      setErreur("Impossible de contacter le serveur.");
    }

    setLoading(false);
  };

  return (
    <>
      <Navbar />
      <main className="paiement-main">
        <div className="paiement-box">

          <h2>Récapitulatif de commande</h2>
          <p className="paiement-info-text">
            Vérifiez votre commande avant de confirmer. Un email de confirmation vous sera envoyé.
          </p>

          <div className="paiement-recap">
            {panier.length === 0 ? (
              <p className="empty">Votre panier est vide.</p>
            ) : (
              panier.map(item => (
                <div key={item.id} className="paiement-row">
                  <div className="paiement-produit">
                    <div className="paiement-img"></div>
                    <div className="paiement-info">
                      <p className="paiement-nom">{item.nom}</p>
                      <p className="paiement-detail">
                        <i className="bi bi-calendar3"></i> {item.date} à {item.time}
                      </p>
                      <p className="paiement-detail">
                        <i className="bi bi-people"></i> {item.places} place{item.places > 1 ? "s" : ""}
                      </p>

                      {/* Détail des types de billets */}
                      {item.billets && item.billets.length > 0 && (
                        <ul className="paiement-billets">
                          {Object.entries(
                            item.billets.reduce((acc, b) => {
                              acc[b.type_billet] = (acc[b.type_billet] || 0) + 1;
                              return acc;
                            }, {})
                          ).map(([type, qte]) => (
                            <li key={type}>
                              {qte}× {LABEL_BILLET[type] ?? type.replace(/_/g, " ").toLowerCase()}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                  <span className="paiement-prix">
                    {(item.prix * (item.places || 1)).toFixed(2)} €
                  </span>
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
              <i className="bi bi-arrow-left"></i> Retour au panier
            </button>
            <button
              className="btn-green"
              onClick={handleConfirmer}
              disabled={loading || panier.length === 0}
            >
              {loading
                ? "Traitement en cours…"
                : `Confirmer la réservation — ${total.toFixed(2)} €`}
            </button>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}