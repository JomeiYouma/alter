import { useState, useEffect } from "react";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Panier.css';

// Regroupe les billets d'un item par type â†’ [{ type, qte, prixUnit }]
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

function getLabelBillet(t) {
  return {
    PLEIN_TARIF:         t('informations.plein_tarif'),
    MOINS_18:            t('informations.tarif_mineur'),
    DIX_HUIT_VINGTCINQ:  t('informations.tarif_25'),
    HANDICAP:            t('informations.tarif_handicap'),
  };
}

export default function Panier() {
  const { t } = useTranslation();
  const [panier, setPanier]             = useState([]);
  const [showCGV, setShowCGV]           = useState(false);
  const [showAuth, setShowAuth]         = useState(false);
  const [guestEmail, setGuestEmail]     = useState("");
  const [guestEmailError, setGuestEmailError] = useState("");

  useEffect(() => {
    document.title = t('panier.title_doc');
    const stored = JSON.parse(localStorage.getItem("panier") || "[]");
    setPanier(stored);
  }, [t]);

  const syncPanier = (updated) => {
    setPanier(updated);
    localStorage.setItem("panier", JSON.stringify(updated));
    window.dispatchEvent(new Event("panierUpdated"));
  };

  // Supprime par id + type pour Ã©viter toute collision entre produits et billets
  const removeItem = (id, type) => {
    syncPanier(panier.filter(item => !(item.id === id && item.type === type)));
  };

  const updateQuantite = (id, delta) => {
    const item = panier.find(i => i.id === id && i.type === 'produit');
    if (!item) return;
    const currentQty = item.quantite || 1;

    if (currentQty <= 1 && delta === -1) {
      if (window.confirm(t('panier.confirm_remove'))) {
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

  // Nombre total d'articles (unitÃ©s, pas lignes)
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
      <Helmet>
        <title>{t('panier.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="panier-main">
        <div className="panier-box">

          <div className="panier-header">
            <h2>{t('panier.title')} <span className="panier-count">{totalArticles}</span></h2>
          </div>

          <div className="panier-table-header">
            <span>{t('panier.product')}</span>
            <span>{t('panier.date')}</span>
            <span>{t('panier.detail')}</span>
            <span>{t('panier.total')}</span>
          </div>

          {panier.length === 0 ? (
            <p className="panier-empty">{t('panier.empty')}</p>
          ) : (
            panier.map(item =>
              item.type === 'produit'
                ? <RowProduit
                    key={`produit-${item.id}`}
                    item={item}
                    onUpdate={updateQuantite}
                    onRemove={removeItem}
                    t={t}
                  />
                : <RowBillet
                    key={`billet-${item.id}`}
                    item={item}
                    onRemove={removeItem}
                    t={t}
                  />
            )
          )}

          {panier.length > 0 && (
            <div className="panier-total-row">
              <span>{t('panier.total')}</span>
              <span>{total.toFixed(2)} â‚¬</span>
            </div>
          )}

          <div className="panier-footer">
            <button className="btn-dark" onClick={() => window.location.href = '/reservation/billets'}>
              {t('panier.confirm')}
            </button>
            <button
              className="btn-green"
              onClick={handleValider}
              disabled={panier.length === 0}
            >
              {t('panier.confirm')}
            </button>
          </div>
        </div>
      </main>

      {/* â”€â”€ Modal auth / invitÃ© â”€â”€ */}
      {showAuth && (
        <div className="modal-overlay">
          <div className="modal-auth">
            <button
              className="modal-auth-close"
              onClick={() => { setShowAuth(false); setGuestEmail(""); setGuestEmailError(""); }}
            >
              <i className="bi bi-x-lg"></i>
            </button>

            <h3>{t('auth_required_title')}</h3>
            <p className="modal-auth-sub">{t('panier.auth_required_desc')}</p>

            <div className="modal-auth-option">
              <div className="modal-auth-option-header">
                <i className="bi bi-person-circle"></i>
                <div>
                  <p className="modal-auth-option-title">{t('auth.login_button')}</p>
                  <p className="modal-auth-option-desc">{t('panier.auth_login_desc')}</p>
                </div>
              </div>
              <div className="modal-auth-option-actions">
                <button className="btn-dark"    onClick={() => window.location.href = '/login'}>{t('auth.login_button')}</button>
                <button className="btn-outline" onClick={() => window.location.href = '/register'}>{t('auth.register_button')}</button>
              </div>
            </div>

            <div className="modal-auth-separator"><span>{t('panier.or')}</span></div>

            <div className="modal-auth-option">
              <div className="modal-auth-option-header">
                <i className="bi bi-envelope"></i>
                <div>
                  <p className="modal-auth-option-title">{t('panier.guest_continue')}</p>
                  <p className="modal-auth-option-desc">{t('panier.auth_guest_desc')}</p>
                </div>
              </div>
              <div className="modal-auth-guest-form">
                <input
                  type="email"
                  placeholder={t('panier.guest_email')}
                  value={guestEmail}
                  onChange={(e) => { setGuestEmail(e.target.value); setGuestEmailError(""); }}
                  className={guestEmailError ? "input-error" : ""}
                />
                {guestEmailError && <p className="modal-auth-error">{guestEmailError}</p>}
                <button className="btn-green" onClick={() => {
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  if (!emailRegex.test(guestEmail)) {
                    setGuestEmailError(t('panier.guest_email_error'));
                    return;
                  }
                  localStorage.setItem("guest_email", guestEmail);
                  setShowAuth(false);
                  setShowCGV(true);
                }}>
                  {t('panier.confirm')} <i className="bi bi-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* â”€â”€ Modal CGV â”€â”€ */}
      {showCGV && (
        <div className="modal-overlay">
          <div className="modal-cgv">
            <h3>{t('panier.cgv_title')}</h3>
            <h4>{t('panier.cgv_subtitle')}</h4>
            <div className="cgv-text">
              <p>Lorem ipsum dolor sit amet consectetur. Euismod sed diam tortor sollicitudin scelerisque turpis. Viverra tellus erat mi porttitor in id condimentum enim. Eu neque gravida quam laoreet enim dolor a habitant.</p>
            </div>
            <div className="cgv-actions">
              <button className="btn-dark" onClick={() => setShowCGV(false)}>{t('panier.back')}</button>
              <button className="btn-green" onClick={() => {
                setShowCGV(false);
                window.location.href = "/paiement";
              }}>
                {t('panier.cgv_accept')}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

// â”€â”€ Ligne PRODUIT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function RowProduit({ item, onUpdate, onRemove, t }) {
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

      <div className="panier-date"><p>â€”</p></div>

      <div className="panier-detail-col">
        <div className="panier-qty">
          <button onClick={() => onUpdate(item.id, -1)}>âˆ’</button>
          <span>{qty}</span>
          <button onClick={() => onUpdate(item.id, +1)}>+</button>
        </div>
        <span className="panier-prix-unit">{parseFloat(item.prix).toFixed(2)} â‚¬ / unitÃ©</span>
      </div>

      <div className="panier-total-col">
        <span className="panier-total">{total} â‚¬</span>
        <button className="panier-remove" onClick={() => onRemove(item.id, 'produit')} title={t('panier.remove')}>
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}

// â”€â”€ Ligne BILLET â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function RowBillet({ item, onRemove, t }) {
  const LABEL_BILLET = getLabelBillet(t);
  const grouped = item.billets && item.billets.length > 0
    ? groupBillets(item.billets)
    : null;

  return (
    <div className="panier-row">
      <div className="panier-produit">
        <div className="panier-img"></div>
        <div>
          <p className="panier-nom">{item.nom}</p>
          <p className="panier-tarif">Billet d'entrÃ©e</p>
        </div>
      </div>

      <div className="panier-date">
        <p>{item.date || 'â€”'}</p>
        <p>{item.time || ''}</p>
      </div>

      <div className="panier-detail-col">
        {grouped ? (
          <ul className="panier-billets-list">
            {grouped.map(b => (
              <li key={b.type}>
                <span className="billet-qte">{b.qte}Ã—</span>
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
                  : `${(parseFloat(b.prixUnit) * b.qte).toFixed(2)} â‚¬`}
              </li>
            ))}
          </ul>
        )}
        <span className="panier-total">{parseFloat(item.prix).toFixed(2)} â‚¬</span>
        <button className="panier-remove" onClick={() => onRemove(item.id, 'billet')} title={t('panier.remove')}>
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}
