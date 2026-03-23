import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Panier.css';

export default function Panier() {
    const [panier, setPanier] = useState([]);
    const [codePromo, setCodePromo] = useState("");
    const [showCGV, setShowCGV] = useState(false);

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem("panier") || "[]");
        setPanier(stored);
    }, []);

    const updatePlaces = (id, delta) => {
        const item = panier.find(i => i.id === id);
        if (item.places === 1 && delta === -1) {
            if (window.confirm("Voulez-vous supprimer cet article du panier ?")) {
                removeItem(id);
            }
            return;
        }
        const updated = panier.map(i =>
            i.id === id ? { ...i, places: Math.min(10, i.places + delta) } : i
        );
        setPanier(updated);
        localStorage.setItem("panier", JSON.stringify(updated));
        window.dispatchEvent(new Event("panierUpdated"));
    };

    const removeItem = (id) => {
        const updated = panier.filter(item => item.id !== id);
        setPanier(updated);
        localStorage.setItem("panier", JSON.stringify(updated));
        window.dispatchEvent(new Event("panierUpdated"));
    };

    const total = panier.reduce((acc, item) => acc + item.prix * item.places, 0);

    return (
        <>
            <Navbar />
            <main className="panier-main">
                <div className="panier-box">
                    <div className="panier-header">
                        <h2>Mon panier <span className="panier-count">{panier.length}</span></h2>
                        <div className="promo-box">
                            <input
                                type="text"
                                placeholder="Code promo"
                                value={codePromo}
                                onChange={(e) => setCodePromo(e.target.value)}
                            />
                            <button className="btn-promo">✓</button>
                        </div>
                    </div>

                    <div className="panier-table-header">
                        <span>Produit</span>
                        <span>Date</span>
                        <span>Quantité</span>
                        <span>Prix unitaire</span>
                        <span>Total</span>
                    </div>

                    {panier.length === 0 ? (
                        <p className="panier-empty">Votre panier est vide.</p>
                    ) : (
                        panier.map(item => (
                            <div key={item.id} className="panier-row">
                                <div className="panier-produit">
                                    <div className="panier-img"></div>
                                    <div>
                                        <p className="panier-nom">{item.nom}</p>
                                        <p className="panier-tarif">Gratuit -18 ans</p>
                                    </div>
                                </div>
                                <div className="panier-date">
                                    <p>{item.date}</p>
                                    <p>{item.time}</p>
                                </div>
                                <div className="panier-qty">
                                    <button onClick={() => updatePlaces(item.id, -1)}>−</button>
                                    <span>{item.places}</span>
                                    <button onClick={() => updatePlaces(item.id, +1)}>+</button>
                                </div>
                                <span className="panier-prix">{item.prix.toFixed(2)}€</span>
                                <span className="panier-total">{(item.prix * item.places).toFixed(2)}€</span>
                            </div>
                        ))
                    )}

                    <div className="panier-footer">
                        <button className="btn-dark" onClick={() => window.location.href = '/reservation'}>
                            Continuer mes achats
                        </button>
                        <button className="btn-green" onClick={() => {
                            const token = localStorage.getItem("token");
                            if (!token) { window.location.href = "/login"; return; }
                            setShowCGV(true);
                        }}>
                            Valider mon panier
                        </button>
                    </div>
                </div>
            </main>

            {showCGV && (
                <div className="modal-overlay">
                    <div className="modal-cgv">
                        <h3>CGV</h3>
                        <h4>Conditions générales de vente de billets en ligne</h4>
                        <div className="cgv-text">
                            <p>Lorem ipsum dolor sit amet consectetur. Euismod sed diam tortor sollicitudin scelerisque turpis. Viverra tellus erat mi porttitor in id condimentum enim. Eu neque gravida quam laoreet enim dolor a habitant. Tempus dictum ornare metus lacus. Quam consequat enim est in et sit. Feugiat tincidunt egestas consectetur risus fames nisl enim malesuada sed. Velit sit a consectetur netus suscipit et facilisis. Faucibus purus feugiat urna eu. Id elementum et est nam mauris velit. Sed tellus turpis consequat sit ut quam fusce tempor vel.</p>
                        </div>
                        <div className="cgv-actions">
                            <button className="btn-dark" onClick={() => setShowCGV(false)}>Retour</button>
                            {/* ✅ Ferme le popup ET redirige vers /paiement */}
                            <button className="btn-green" onClick={() => {
                                setShowCGV(false);
                                window.location.href = "/paiement";
                            }}>
                                Accepter les conditions
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <Footer />
        </>
    );
}
