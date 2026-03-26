import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Boutique.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function Boutique() {
  const { t } = useTranslation();
  const [produits, setProduits] = useState([]);
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState(null);
  const [notification, setNotification] = useState(null);
  const [panierCount, setPanierCount] = useState(0);

  const categories = [t('boutique.all_products'), t('boutique.posters'), t('boutique.clothes'), t('boutique.books'), t('boutique.accessories')];

  useEffect(() => {
    document.title = t('boutique.title_doc');
    fetch(`${API}/api/produits`)
      .then(res => res.json())
      .then(data => setProduits(data.produits || []))
      .catch(() => console.error(t('boutique.error_loading')));

    setCategorie(t('boutique.all_products'));

    // Charger le count du panier
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    setPanierCount(panier.length);
  }, [t]);

  const filtered = produits.filter(p => {
    const matchCat = categorie === t('boutique.all_products') || p.categorie === categorie;
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // ========== AJOUTER AU PANIER ==========
  const ajouterAuPanier = (produit) => {
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");

    // VÃ©rifier si le produit est dÃ©jÃ  dans le panier
    const existant = panier.find(item => item.id === produit.id && item.type === 'produit');

    if (existant) {
      existant.quantite += 1;
    } else {
      panier.push({
        id: produit.id,
        type: 'produit',
        nom: produit.nom,
        prix: parseFloat(produit.prix),
        quantite: 1,
        categorie: produit.categorie
      });
    }

    localStorage.setItem("panier", JSON.stringify(panier));
    window.dispatchEvent(new Event("panierUpdated"));
    setPanierCount(panier.length);

    // Notification
    setNotification(`"${produit.nom}" ${t('boutique.added_notification')}`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <>
      <Helmet>
        <title>{t('boutique.title_doc')}</title>
      </Helmet>
      <div className="dark-page">
        <Navbar />
      </div>

      {/* ========== NOTIFICATION ========== */}
      {notification && (
        <div className="boutique-notif">
          <i className="bi bi-check-circle"></i> {notification}
        </div>
      )}

      <main className="boutique-main">

        {/* Glows dÃ©coratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        {/* ========== HEADER ========== */}
        <div className="boutique-header">
          <h1><span className="red">{t('boutique.title').split(' ')[0]} </span>{t('boutique.title').split(' ').slice(1).join(' ')}</h1>
          <div className="boutique-redline"></div>
          <p className="boutique-desc">{t('boutique.description')}</p>
        </div>

        {/* ========== RECHERCHE ========== */}
        <div className="boutique-search">
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder={t('boutique.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* ========== FILTRES ========== */}
        <div className="boutique-filters">
          <span className="filter-label"><i className="bi bi-funnel"></i> {t('boutique.categories_label')}</span>
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${categorie === cat ? 'active' : ''}`}
              onClick={() => setCategorie(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ========== META ========== */}
        <div className="boutique-meta">
          <span style={{ color: '#ffffff' }}>{filtered.length} {t('boutique.products_found')}</span>
          <button className="btn-panier-boutique" onClick={() => window.location.href = '/panier'}>
            <i className="bi bi-bag"></i> {t('boutique.cart_button')} ({panierCount})
          </button>
        </div>

        {/* ========== GRILLE PRODUITS ========== */}
        <div className="boutique-grid">
          {filtered.map(produit => (
            <div key={produit.id} className="boutique-card">
              <div className="boutique-img"></div>
              <div className="boutique-info">
                <span className={`boutique-cat cat-${produit.categorie.toLowerCase().replace('Ãª', 'e').replace('Ã®', 'i')}`}>
                  {produit.categorie}
                </span>
                <p className="boutique-nom">{produit.nom}</p>
                <div className="boutique-footer">
                  <p className="boutique-prix">{parseFloat(produit.prix).toFixed(2)}â‚¬</p>
                  <button className="boutique-add" onClick={() => ajouterAuPanier(produit)} title={t('boutique.add_to_cart')}>
                    <i className="bi bi-cart"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ========== INFOS BOUTIQUE ========== */}
        <div className="boutique-infos">
          <h4>{t('boutique.info_title')}</h4>
          <div className="boutique-infos-grid">
            <div>
              <p className="info-title">{t('boutique.shipping')}</p>
              <p>{t('boutique.shipping_desc')}</p>
            </div>
            <div>
              <p className="info-title">{t('boutique.returns')}</p>
              <p>{t('boutique.returns_desc')}</p>
            </div>
            <div>
              <p className="info-title">{t('boutique.payment')}</p>
              <p>{t('boutique.payment_desc')}</p>
            </div>
          </div>
        </div>

      </main>
      <Footer />
    </>
  );
}
