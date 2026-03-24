import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Panier.css';

const LABEL_BILLET = {
    PLEIN_TARIF:         "Plein tarif",
    MOINS_18:            "Tarif -18 ans",
    DIX_HUIT_VINGTCINQ:  "18–25 ans",
    HANDICAP:            "Tarif handicap",
};

// Regroupe les billets d'un item par type → [{ type, label, qte, prixUnit }]
function groupBillets(billets) {
    const acc = {};
    for (const b of billets) {
        if (!acc[b.type_billet]) {
            acc[b.type_billet] = { type: b.type_billet, qte: 0, prixUnit: b.prix_unitaire ?? 0 };
        }
        acc[b.type_billet].qte += 1;
    }
    return Object.values(acc);
}

export default function Panier() {
    const [panier, setPanier]       = useState([]);
    const [codePromo, setCodePromo] = useState("");
    const [showCGV, setShowCGV]     = useState(false);
    const [showAuth, setShowAuth]   = useState(false);  // modale choix connexion/invité
    const [guestEmail, setGuestEmail] = useState("");
    const [guestEmailError, setGuestEmailError] = useState("");

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem("panier") || "[]");
        setPanier(stored);
    }, []);

    // ========== SUPPRIMER UN ARTICLE ==========
    const removeItem = (id) => {
        const updated = panier.filter(item => item.id !== id);
        setPanier(updated);
        localStorage.setItem("panier", JSON.stringify(updated));
        window.dispatchEvent(new Event("panierUpdated"));
    };

    // ========== UPDATE QUANTITÉ (produits uniquement) ==========
    const updateQuantite = (id, delta) => {
        const item = panier.find(i => i.id === id);
        const currentQty = item.quantite || 1;

        if (currentQty <= 1 && delta === -1) {
            if (window.confirm("Voulez-vous supprimer cet article du panier ?")) {
                removeItem(id);
            }
            return;
        }

        const updated = panier.map(i =>
            i.id === id
                ? { ...i, quantite: Math.min(10, currentQty + delta) }
                : i
        );
        setPanier(updated);
        localStorage.setItem("panier", JSON.stringify(updated));
        window.dispatchEvent(new Event("panierUpdated"));
    };

    const total = panier.reduce((acc, item) => {
        if (item.type === 'produit') {
            return acc + parseFloat(item.prix) * (item.quantite || 1);
        }
        // Pour les billets, le prix est déjà le total de la réservation
        return acc + parseFloat(item.prix);
    }, 0);

    return (
        <>
            <Navbar />
            <main className="panier-main">
                <div className="panier-box">

                    {/* ========== HEADER ========== */}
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

                    {/* ========== TABLE HEADER ========== */}
                    <div className="panier-table-header">
                        <span>Produit</span>
                        <span>Date</span>
                        <span>Détail</span>
                        <span>Total</span>
                    </div>

                    {/* ========== ARTICLES ========== */}
                    {panier.length === 0 ? (
                        <p className="panier-empty">Votre panier est vide.</p>
                    ) : (
                        panier.map(item => (
                            item.type === 'produit'
                                ? <RowProduit
                                    key={item.id}
                                    item={item}
                                    onUpdate={updateQuantite}
                                    onRemove={removeItem}
                                  />
                                : <RowBillet
                                    key={item.id}
                                    item={item}
                                    onRemove={removeItem}
                                  />
                        ))
                    )}

                    {/* ========== TOTAL ========== */}
                    {panier.length > 0 && (
                        <div className="panier-total-row">
                            <span>Total</span>
                            <span>{total.toFixed(2)}€</span>
                        </div>
                    )}

                    {/* ========== FOOTER ========== */}
                    <div className="panier-footer">
                        <button className="btn-dark" onClick={() => window.location.href = '/reservation/billets'}>
                            Continuer mes achats
                        </button>
                        <button className="btn-green" onClick={() => {
                            const token = localStorage.getItem("token");
                            if (token) { setShowCGV(true); }
                            else { setShowAuth(true); }
                        }}>
                            Valider mon panier
                        </button>
                    </div>
                </div>
            </main>

            {/* ========== MODAL AUTH / INVITÉ ========== */}
            {showAuth && (
                <div className="modal-overlay">
                    <div className="modal-auth">
                        <button className="modal-auth-close" onClick={() => { setShowAuth(false); setGuestEmail(""); setGuestEmailError(""); }}>
                            <i className="bi bi-x-lg"></i>
                        </button>

                        <h3>Finaliser ma commande</h3>
                        <p className="modal-auth-sub">Choisissez comment continuer</p>

                        {/* Option 1 : compte */}
                        <div className="modal-auth-option">
                            <div className="modal-auth-option-header">
                                <i className="bi bi-person-circle"></i>
                                <div>
                                    <p className="modal-auth-option-title">Se connecter ou créer un compte</p>
                                    <p className="modal-auth-option-desc">Accédez à votre historique et gérez vos réservations</p>
                                </div>
                            </div>
                            <div className="modal-auth-option-actions">
                                <button className="btn-dark" onClick={() => window.location.href = '/login'}>
                                    Se connecter
                                </button>
                                <button className="btn-outline" onClick={() => window.location.href = '/register'}>
                                    Créer un compte
                                </button>
                            </div>
                        </div>

                        <div className="modal-auth-separator"><span>ou</span></div>

                        {/* Option 2 : invité */}
                        <div className="modal-auth-option">
                            <div className="modal-auth-option-header">
                                <i className="bi bi-envelope"></i>
                                <div>
                                    <p className="modal-auth-option-title">Continuer en tant qu'invité</p>
                                    <p className="modal-auth-option-desc">Recevez votre confirmation par email sans créer de compte</p>
                                </div>
                            </div>
                            <div className="modal-auth-guest-form">
                                <input
                                    type="email"
                                    placeholder="Votre adresse email"
                                    value={guestEmail}
                                    onChange={(e) => { setGuestEmail(e.target.value); setGuestEmailError(""); }}
                                    className={guestEmailError ? "input-error" : ""}
                                />
                                {guestEmailError && <p className="modal-auth-error">{guestEmailError}</p>}
                                <button className="btn-green" onClick={() => {
                                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                    if (!emailRegex.test(guestEmail)) {
                                        setGuestEmailError("Veuillez saisir un email valide.");
                                        return;
                                    }
                                    localStorage.setItem("guest_email", guestEmail);
                                    setShowAuth(false);
                                    setShowCGV(true);
                                }}>
                                    Continuer <i className="bi bi-arrow-right"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ========== MODAL CGV ========== */}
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

// ─────────────────────────────────────────────
//  Ligne PRODUIT : +/− quantité classique
// ─────────────────────────────────────────────
function RowProduit({ item, onUpdate, onRemove }) {
    const qty   = item.quantite || 1;
    const total = (parseFloat(item.prix) * qty).toFixed(2);

    return (
        <div className="panier-row">
            <div className="panier-produit">
                <div className="panier-img"></div>
                <div>
                    <p className="panier-nom">{item.nom}</p>
                    <p className="panier-tarif">{item.categorie}</p>
                </div>
            </div>

            <div className="panier-date">
                <p>—</p>
            </div>

            {/* Détail : quantité modifiable + prix unitaire */}
            <div className="panier-detail-col">
                <div className="panier-qty">
                    <button onClick={() => onUpdate(item.id, -1)}>−</button>
                    <span>{qty}</span>
                    <button onClick={() => onUpdate(item.id, +1)}>+</button>
                </div>
                <span className="panier-prix-unit">{parseFloat(item.prix).toFixed(2)}€ / unité</span>
            </div>

            <div className="panier-total-col">
                <span className="panier-total">{total}€</span>
                <button className="panier-remove" onClick={() => onRemove(item.id)} title="Supprimer">
                    <i className="bi bi-trash"></i>
                </button>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
//  Ligne BILLET : lecture seule + modifier
// ─────────────────────────────────────────────
function RowBillet({ item, onRemove }) {
    const grouped = item.billets && item.billets.length > 0
        ? groupBillets(item.billets)
        : null;

    return (
        <div className="panier-row">
            <div className="panier-produit">
                <div className="panier-img"></div>
                <div>
                    <p className="panier-nom">{item.nom}</p>
                    <p className="panier-tarif">Billet d'entrée</p>
                </div>
            </div>

            <div className="panier-date">
                <p>{item.date || '—'}</p>
                <p>{item.time || ''}</p>
            </div>

            {/* Détail : qté x label uniquement */}
            <div className="panier-detail-col">
                {grouped ? (
                    <ul className="panier-billets-list">
                        {grouped.map(b => (
                            <li key={b.type}>
                                <span className="billet-qte">{b.qte}×</span>
                                <span className="billet-label">
                                    {LABEL_BILLET[b.type] ?? b.type.replace(/_/g, ' ').toLowerCase()}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <span className="panier-tarif">{item.places} place{item.places > 1 ? 's' : ''}</span>
                )}
                <a className="panier-modifier-link" href="/reservation/billets">
                    <i className="bi bi-pencil"></i> Modifier
                </a>
            </div>

            {/* Total : prix par ligne alignés avec les labels + total en gras */}
            <div className="panier-total-col">
                {grouped && (
                    <ul className="panier-billets-prix-list">
                        {grouped.map(b => (
                            <li key={b.type}>
                                {parseFloat(b.prixUnit) === 0
                                    ? <span className="billet-gratuit">Gratuit</span>
                                    : `${(parseFloat(b.prixUnit) * b.qte).toFixed(2)}€`}
                            </li>
                        ))}
                    </ul>
                )}
                <span className="panier-total">{parseFloat(item.prix).toFixed(2)}€</span>
                <button className="panier-remove" onClick={() => onRemove(item.id)} title="Supprimer">
                    <i className="bi bi-trash"></i>
                </button>
            </div>
        </div>
    );
}