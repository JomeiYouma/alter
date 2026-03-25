import { useState } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Paiement.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

const LABEL_BILLET = {
  PLEIN_TARIF:         "Plein tarif",
  MOINS_18:            "Tarif -18 ans",
  DIX_HUIT_VINGTCINQ:  "18–25 ans",
  HANDICAP:            "Tarif handicap",
};

function itemTotal(item) {
  if (item.type === 'produit') return parseFloat(item.prix) * (item.quantite || 1);
  return parseFloat(item.prix);
}

function itemQte(item) {
  if (item.type === 'produit') return item.quantite || 1;
  return item.places || 1;
}

export default function Paiement() {
  const [loading, setLoading] = useState(false);
  const [erreur,  setErreur]  = useState("");

  const panier = JSON.parse(localStorage.getItem("panier") || "[]");
  const total  = panier.reduce((acc, item) => acc + itemTotal(item), 0);

  const handleConfirmer = async () => {
    const token      = localStorage.getItem("token");
    const guestEmail = localStorage.getItem("guest_email");

    if (!token && !guestEmail) {
      window.location.href = "/login";
      return;
    }
    if (panier.length === 0) { setErreur("Votre panier est vide."); return; }

    setLoading(true);
    setErreur("");

    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    // Données collectées pour l'email groupé final
    const reservationsCreees = [];
    const commandesCreees    = [];

    try {
      // ── 1. Billets ─────────────────────────────────────────────────────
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
            send_email:  false,   // on groupera dans l'email final
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErreur(data.error || "Erreur lors de la réservation.");
          setLoading(false);
          return;
        }
        reservationsCreees.push(data);
      }

      // ── 2. Produits ────────────────────────────────────────────────────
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
            send_email:  false,   // on groupera dans l'email final
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErreur(data.error || "Erreur lors de la commande produits.");
          setLoading(false);
          return;
        }
        commandesCreees.push(data);
      }

      // ── 3. Email récapitulatif groupé ──────────────────────────────────
      const emailDest = token
        ? null           // le backend retrouvera l'email via le token
        : guestEmail;

      await fetch(`${API}/api/email/confirmation`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          guest_email:  emailDest,
          reservations: reservationsCreees,
          commandes:    commandesCreees,
        }),
      });
      // On ne bloque pas sur l'erreur email — la commande est déjà créée

      // ── 4. Nettoyage & redirection ─────────────────────────────────────
      localStorage.removeItem("panier");
      localStorage.removeItem("guest_email");
      window.dispatchEvent(new Event("panierUpdated"));
      window.location.href = "/confirmation";

    } catch {
      setErreur("Impossible de contacter le serveur.");
      setLoading(false);
    }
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

                      {item.type !== 'produit' && item.date && (
                        <p className="paiement-detail">
                          <i className="bi bi-calendar3"></i> {item.date} à {item.time}
                        </p>
                      )}

                      <p className="paiement-detail">
                        <i className={item.type === 'produit' ? "bi bi-box" : "bi bi-people"}></i>
                        {item.type === 'produit'
                          ? ` ${itemQte(item)} article${itemQte(item) > 1 ? "s" : ""}`
                          : ` ${itemQte(item)} place${itemQte(item) > 1 ? "s" : ""}`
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
                              {qte}× {LABEL_BILLET[type] ?? type.replace(/_/g, " ").toLowerCase()}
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
              <i className="bi bi-arrow-left"></i> Retour au panier
            </button>
            <button
              className="btn-green"
              onClick={handleConfirmer}
              disabled={loading || panier.length === 0}
            >
              {loading
                ? "Traitement en cours…"
                : `Confirmer ma commande — ${total.toFixed(2)} €`}
            </button>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}