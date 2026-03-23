import { useState } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Paiement.css';

const API = "http://localhost/alter/backend/public";

export default function Paiement() {
    const [loading, setLoading] = useState(false);
    const [erreur, setErreur] = useState("");

    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    const total = panier.reduce((acc, item) => acc + item.prix * item.places, 0);

    const handlePayer = async () => {
        const token = localStorage.getItem("token");
        if (!token) { window.location.href = "/login"; return; }
        if (panier.length === 0) { setErreur("Votre panier est vide"); return; }

        setLoading(true);
        setErreur("");

        try {
            for (const item of panier) {
                const res = await fetch(`${API}/api/reservations`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        places: item.places,
                        date: item.date,
                        time: item.time
                    })
                });

                if (!res.ok) {
                    const data = await res.json();
                    setErreur(data.error || "Erreur lors de la réservation");
                    setLoading(false);
                    return;
                }
            }

            // ✅ Vider le panier après paiement
            localStorage.removeItem("panier");
            window.dispatchEvent(new Event("panierUpdated"));
            window.location.href = "/confirmation";

        } catch {
            setErreur("Impossible de contacter le serveur");
        }
        setLoading(false);
    };

    return (
        <>
            <Navbar />
            <main className="paiement-main">
                <div className="paiement-box">
                    <h2>Récapitulatif de commande</h2>

                    {/* Récap du panier */}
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
                                            <p className="paiement-detail">📅 {item.date} à {item.time}</p>
                                            <p className="paiement-detail">👥 {item.places} place(s)</p>
                                        </div>
                                    </div>
                                    <span className="paiement-prix">{(item.prix * item.places).toFixed(2)}€</span>
                                </div>
                            ))
                        )}

                        <div className="paiement-total">
                            <span>Total</span>
                            <span>{total.toFixed(2)}€</span>
                        </div>
                    </div>

                    {/* Formulaire fictif */}
                    <div className="paiement-form">
                        <h3>Informations de paiement</h3>
                        <div className="form-group">
                            <label>Nom sur la carte</label>
                            <input type="text" placeholder="Jean Dupont" disabled />
                        </div>
                        <div className="form-group">
                            <label>Numéro de carte</label>
                            <input type="text" placeholder="•••• •••• •••• ••••" disabled />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Date d'expiration</label>
                                <input type="text" placeholder="MM/AA" disabled />
                            </div>
                            <div className="form-group">
                                <label>CVV</label>
                                <input type="text" placeholder="•••" disabled />
                            </div>
                        </div>
                        <p className="paiement-fictif">
                            <i className="bi bi-info-circle"></i> Paiement fictif — aucune donnée bancaire requise
                        </p>
                    </div>

                    {erreur && <p className="error">{erreur}</p>}

                    <div className="paiement-actions">
                        <button className="btn-dark" onClick={() => window.location.href = "/panier"}>
                            Retour au panier
                        </button>
                        <button className="btn-green" onClick={handlePayer} disabled={loading}>
                            {loading ? "Traitement..." : `Confirmer le paiement — ${total.toFixed(2)}€`}
                        </button>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
