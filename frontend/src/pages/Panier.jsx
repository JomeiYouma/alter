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

// Regroupe les billets d'un item par type → [{ type, qte, prixUnit }]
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
  const [panier, setPanier]             = useState([]);
  const [showCGV, setShowCGV]           = useState(false);
  const [showAuth, setShowAuth]         = useState(false);
  const [guestEmail, setGuestEmail]     = useState("");
  const [guestEmailError, setGuestEmailError] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("panier") || "[]");
    setPanier(stored);
  }, []);

  const syncPanier = (updated) => {
    setPanier(updated);
    localStorage.setItem("panier", JSON.stringify(updated));
    window.dispatchEvent(new Event("panierUpdated"));
  };

  // Supprime par id + type pour éviter toute collision entre produits et billets
  const removeItem = (id, type) => {
    syncPanier(panier.filter(item => !(item.id === id && item.type === type)));
  };

  const updateQuantite = (id, delta) => {
    const item = panier.find(i => i.id === id && i.type === 'produit');
    if (!item) return;
    const currentQty = item.quantite || 1;

    if (currentQty <= 1 && delta === -1) {
      if (window.confirm("Voulez-vous supprimer cet article du panier ?")) {
        removeItem(id, 'produit');
      }
      return;
    }

    syncPanier(panier.map(i =>
      (i.id === id && i.type === 'produit')
        ? { ...i, quantite: Math.min(10, Math.max(1, currentQty + delta)) }
        : i
    ));
  };

  const total = panier.reduce((acc, item) => {
    if (item.type === 'produit') return acc + parseFloat(item.prix) * (item.quantite || 1);
    return acc + parseFloat(item.prix);
  }, 0);

  // Nombre total d'articles (unités, pas lignes)
  const totalArticles = panier.reduce((acc, item) => {
    if (item.type === 'produit') return acc + (item.quantite || 1);
    return acc + (item.places || 1);
  }, 0);

  const handleValider = () => {
    const token = localStorage.getItem("token");
    if (token) setShowCGV(true);
    else       setShowAuth(true);
  };

  return (
    <>
      <Navbar />
      <main className="panier-main">
        <div className="panier-box">

          <div className="panier-header">
            <h2>Mon panier <span className="panier-count">{totalArticles}</span></h2>
          </div>

          <div className="panier-table-header">
            <span>Produit</span>
            <span>Date</span>
            <span>Détail</span>
            <span>Total</span>
          </div>

          {panier.length === 0 ? (
            <p className="panier-empty">Votre panier est vide.</p>
          ) : (
            panier.map(item =>
              item.type === 'produit'
                ? <RowProduit
                    key={`produit-${item.id}`}
                    item={item}
                    onUpdate={updateQuantite}
                    onRemove={removeItem}
                  />
                : <RowBillet
                    key={`billet-${item.id}`}
                    item={item}
                    onRemove={removeItem}
                  />
            )
          )}

          {panier.length > 0 && (
            <div className="panier-total-row">
              <span>Total</span>
              <span>{total.toFixed(2)} €</span>
            </div>
          )}

          <div className="panier-footer">
            <button className="btn-dark" onClick={() => window.location.href = '/reservation/billets'}>
              Continuer mes achats
            </button>
            <button
              className="btn-green"
              onClick={handleValider}
              disabled={panier.length === 0}
            >
              Valider mon panier
            </button>
          </div>
        </div>
      </main>

      {/* ── Modal auth / invité ── */}
      {showAuth && (
        <div className="modal-overlay">
          <div className="modal-auth">
            <button
              className="modal-auth-close"
              onClick={() => { setShowAuth(false); setGuestEmail(""); setGuestEmailError(""); }}
            >
              <i className="bi bi-x-lg"></i>
            </button>

            <h3>Finaliser ma commande</h3>
            <p className="modal-auth-sub">Choisissez comment continuer</p>

            <div className="modal-auth-option">
              <div className="modal-auth-option-header">
                <i className="bi bi-person-circle"></i>
                <div>
                  <p className="modal-auth-option-title">Se connecter ou créer un compte</p>
                  <p className="modal-auth-option-desc">Accédez à votre historique et gérez vos réservations</p>
                </div>
              </div>
              <div className="modal-auth-option-actions">
                <button className="btn-dark"    onClick={() => window.location.href = '/login'}>Se connecter</button>
                <button className="btn-outline" onClick={() => window.location.href = '/register'}>Créer un compte</button>
              </div>
            </div>

            <div className="modal-auth-separator"><span>ou</span></div>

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

      {/* ── Modal CGV ── */}
      {showCGV && (
        <div className="modal-overlay">
          <div className="modal-cgv">
            <h3>CGV</h3>
            <h4>Conditions générales de vente de billets en ligne</h4>
            <div className="cgv-text">
              <p>Lorem ipsum dolor sit amet consectetur. Euismod sed diam tortor sollicitudin scelerisque turpis. Viverra tellus erat mi porttitor in id condimentum enim. Eu neque gravida quam laoreet enim dolor a habitant.</p>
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

// ── Ligne PRODUIT ──────────────────────────────────────────────────────────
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

      <div className="panier-date"><p>—</p></div>

      <div className="panier-detail-col">
        <div className="panier-qty">
          <button onClick={() => onUpdate(item.id, -1)}>−</button>
          <span>{qty}</span>
          <button onClick={() => onUpdate(item.id, +1)}>+</button>
        </div>
        <span className="panier-prix-unit">{parseFloat(item.prix).toFixed(2)} € / unité</span>
      </div>

      <div className="panier-total-col">
        <span className="panier-total">{total} €</span>
        <button className="panier-remove" onClick={() => onRemove(item.id, 'produit')} title="Supprimer">
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}

// ── Ligne BILLET ───────────────────────────────────────────────────────────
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

      <div className="panier-total-col">
        {grouped && (
          <ul className="panier-billets-prix-list">
            {grouped.map(b => (
              <li key={b.type}>
                {parseFloat(b.prixUnit) === 0
                  ? <span className="billet-gratuit">Gratuit</span>
                  : `${(parseFloat(b.prixUnit) * b.qte).toFixed(2)} €`}
              </li>
            ))}
          </ul>
        )}
        <span className="panier-total">{parseFloat(item.prix).toFixed(2)} €</span>
        <button className="panier-remove" onClick={() => onRemove(item.id, 'billet')} title="Supprimer">
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}