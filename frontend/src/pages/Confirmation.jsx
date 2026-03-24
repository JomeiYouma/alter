import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Confirmation.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function Confirmation() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const dateAchat = new Date().toLocaleDateString('fr-FR');

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const res = await fetch(`${API}/api/reservations`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        // ✅ Seulement les réservations actives
        setReservations(data.reservations.filter(r => !r.annulation));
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
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) fetchReservations();
    } catch {
      alert("Erreur lors de l'annulation");
    }
  };

  return (
    <>
      <Navbar />
      <main className="confirmation-main">
        <div className="confirmation-box">
          <h2>Votre commande a été validée</h2>

          {loading ? (
            <p className="empty">Chargement...</p>
          ) : reservations.length === 0 ? (
            <p className="empty">Aucune réservation trouvée.</p>
          ) : (
            reservations.map((r) => (
              <div key={r.id} className="confirmation-row">
                <div className="confirmation-produit">
                  <div className="confirmation-img"></div>
                  <div className="confirmation-details">
                    <p className="confirmation-nom">ALTER</p>
                    <p className="confirmation-tarif">Gratuit -18 ans</p>
                    <p className="confirmation-prix">0,00 €</p>
                    <p className="confirmation-date"><i className="bi bi-calendar3"></i> {r.reservation_date}</p>
                    <p className="confirmation-time"><i className="bi bi-clock"></i> {r.reservation_time}</p>
                    <p className="confirmation-places"><i className="bi bi-people"></i> {r.places} place(s)</p>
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

                <div className="confirmation-infos">
                  <h4>INFORMATIONS SUR VOTRE ACHAT</h4>
                  <div className="infos-row">
                    <span>Commande :</span>
                    <span>#{r.id}</span>
                  </div>
                  <div className="infos-row">
                    <span>Du :</span>
                    <span>{dateAchat}</span>
                  </div>
                  <div className="infos-row">
                    <span>Montant :</span>
                    <span>0,00 €</span>
                  </div>
                </div>
              </div>
            ))
          )}

          <button className="btn-dark" onClick={() => window.location.href = "/"}>
            Retour à l'accueil
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}
