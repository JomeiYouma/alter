import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Boutique.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

// Normalise une chaîne : minuscules + suppression des accents
const normalize = (str) =>
  str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const CATEGORY_DB_MAP = {
  posters:     normalize('Affiches'),
  clothes:     normalize('Vêtements'),
  accessories: normalize('Accessoires'),
};

const useTranslateCategorie = () => {
  const { t } = useTranslation();
  return (categorie) => {
    const key = Object.keys(CATEGORY_DB_MAP).find(k => normalize(categorie) === CATEGORY_DB_MAP[k]);
    if (key) return t(`boutique.${key}`).toUpperCase();
    return categorie.toUpperCase();
  };
};

export default function Boutique() {
  const { t } = useTranslation();
  const translateCategorie = useTranslateCategorie();

  const translateNom = (nom) => {
    const slug = normalize(nom).replace(/[\s\-']/g, '_');
    const key = `boutique.product.${slug}`;
    const translated = t(key);
    return translated === key ? nom : translated;
  };
  const [produits, setProduits] = useState([]);
  const [search, setSearch] = useState("");
  const [categorieKey, setCategorieKey] = useState('all');
  const [notification, setNotification] = useState(null);
  const [panierCount, setPanierCount] = useState(0);
  const [variants, setVariants] = useState({});
  const [variantIndex, setVariantIndex] = useState({});
  const [modalProduit, setModalProduit] = useState(null);
  const [modalVariantIndex, setModalVariantIndex] = useState(0);

  const categories = [
    { key: 'all',         label: t('boutique.all_products') },
    { key: 'posters',     label: t('boutique.posters') },
    { key: 'clothes',     label: t('boutique.clothes') },
    { key: 'accessories', label: t('boutique.accessories') },
  ];

  useEffect(() => {
    document.title = t('boutique.title_doc');
    fetch(`${API}/api/produits`)
      .then(res => res.json())
      .then(data => {
        const prods = data.produits || [];
        setProduits(prods);
        prods.forEach(p => {
          fetch(`${API}/api/produit/variants?id=${p.id}`)
            .then(res => res.json())
            .then(v => {
              if (v.variants && v.variants.length > 0) {
                setVariants(prev => ({ ...prev, [p.id]: v.variants }));
                setVariantIndex(prev => ({ ...prev, [p.id]: 0 }));
              }
            });
        });
      })
      .catch(() => console.error(t('boutique.error_loading')));

    setCategorieKey('all');
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    setPanierCount(panier.length);
  }, [t]);

  const filtered = produits.filter(p => {
    const matchCat = categorieKey === 'all' || normalize(p.categorie) === CATEGORY_DB_MAP[categorieKey];
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const getImage = (produit) => {
    const v = variants[produit.id];
    if (v && v.length > 0) {
      return v[variantIndex[produit.id] || 0].image_url;
    }
    return produit.image || null;
  };

  const prevVariant = (e, produitId) => {
    e.stopPropagation();
    const v = variants[produitId];
    if (!v) return;
    setVariantIndex(prev => ({
      ...prev,
      [produitId]: (prev[produitId] - 1 + v.length) % v.length
    }));
  };

  const nextVariant = (e, produitId) => {
    e.stopPropagation();
    const v = variants[produitId];
    if (!v) return;
    setVariantIndex(prev => ({
      ...prev,
      [produitId]: (prev[produitId] + 1) % v.length
    }));
  };

  const ouvrirModal = (produit) => {
    setModalProduit(produit);
    setModalVariantIndex(variantIndex[produit.id] || 0);
  };

  const fermerModal = () => setModalProduit(null);

  const getModalImage = () => {
    if (!modalProduit) return null;
    const v = variants[modalProduit.id];
    if (v && v.length > 0) return v[modalVariantIndex].image_url;
    return modalProduit.image || null;
  };

  const ajouterAuPanier = (produit, couleur) => {
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    const existant = panier.find(item => item.id === produit.id && item.type === 'produit' && item.couleur === couleur);
    if (existant) {
      existant.quantite += 1;
    } else {
      panier.push({
        id: produit.id,
        type: 'produit',
        nom: produit.nom,
        prix: parseFloat(produit.prix),
        quantite: 1,
        categorie: produit.categorie,
        couleur: couleur || null,
        image: getModalImage() || produit.image || null
      });
    }
    localStorage.setItem("panier", JSON.stringify(panier));
    window.dispatchEvent(new Event("panierUpdated"));
    setPanierCount(panier.length);
    setNotification(`"${produit.nom}" ${couleur ? `(${couleur}) ` : ''}${t('boutique.added_notification')}`);
    setTimeout(() => setNotification(null), 3000);
    fermerModal();
  };

  return (
    <>
      <Helmet>
        <title>{t('boutique.title_doc')}</title>
      </Helmet>
      <div className="dark-page">
        <Navbar />
      </div>

      {notification && (
        <div className="boutique-notif">
          <i className="bi bi-check-circle"></i> {notification}
        </div>
      )}

      <main className="boutique-main">
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        <div className="boutique-header">
          <h1><span className="red">{t('boutique.title').split(' ')[0]} </span>{t('boutique.title').split(' ').slice(1).join(' ')}</h1>
          <div className="boutique-redline"></div>
          <p className="boutique-desc">{t('boutique.description')}</p>
        </div>

        <div className="boutique-search">
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder={t('boutique.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="boutique-filters">
          <span className="filter-label"><i className="bi bi-funnel"></i> {t('boutique.categories_label')}</span>
          {categories.map(cat => (
            <button
              key={cat.key}
              className={`filter-btn ${categorieKey === cat.key ? 'active' : ''}`}
              onClick={() => setCategorieKey(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="boutique-meta">
          <span style={{ color: '#ffffff' }}>{filtered.length} {t('boutique.products_found')}</span>
          <button className="btn-panier-boutique" onClick={() => window.location.href = '/panier'}>
            <i className="bi bi-bag"></i> {t('boutique.cart_button')} ({panierCount})
          </button>
        </div>

        {/* ========== GRILLE PRODUITS ========== */}
        <div className="boutique-grid">
          {filtered.map(produit => {
            const img = getImage(produit);
            const v = variants[produit.id];
            const idx = variantIndex[produit.id] || 0;
            return (
              <div key={produit.id} className="boutique-card" onClick={() => ouvrirModal(produit)}>
                <div className="boutique-img">
                  {img
                    ? <img src={img} alt={produit.nom} />
                    : <div className="boutique-img-placeholder"></div>
                  }
                  {v && v.length > 1 && (
                    <div className="boutique-arrows">
                      <button onClick={(e) => prevVariant(e, produit.id)}><i className="bi bi-chevron-left"></i></button>
                      <button onClick={(e) => nextVariant(e, produit.id)}><i className="bi bi-chevron-right"></i></button>
                    </div>
                  )}
                  {v && v.length > 1 && (
                    <div className="boutique-dots">
                      {v.map((_, i) => (
                        <span key={i} className={`dot ${i === idx ? 'active' : ''}`}></span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="boutique-info">
                  <span className={`boutique-cat cat-${normalize(produit.categorie)}`}>
                    {translateCategorie(produit.categorie)}
                  </span>
                  <p className="boutique-nom">{translateNom(produit.nom)}</p>
                  <div className="boutique-footer">
                    <p className="boutique-prix">{parseFloat(produit.prix).toFixed(2)}€</p>
                    <button className="boutique-add" onClick={(e) => { e.stopPropagation(); ouvrirModal(produit); }} title={t('boutique.add_to_cart')}>
                      <i className="bi bi-cart"></i>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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

      {/* ========== MODALE ========== */}
      {modalProduit && (
        <div className="modal-overlay" onClick={fermerModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={fermerModal}><i className="bi bi-x-lg"></i></button>
            <div className="modal-img">
              {getModalImage()
                ? <img src={getModalImage()} alt={modalProduit.nom} />
                : <div className="boutique-img-placeholder"></div>
              }
            </div>
            <div className="modal-info">
              <span className={`boutique-cat cat-${normalize(modalProduit.categorie)}`}>
                {translateCategorie(modalProduit.categorie)}
              </span>
              <h2 className="modal-nom">{translateNom(modalProduit.nom)}</h2>
              <p className="modal-prix">{parseFloat(modalProduit.prix).toFixed(2)}€</p>

              {variants[modalProduit.id] && (
                <div className="modal-couleurs">
                  <p className="modal-couleur-label">{t('boutique.color_label')} : <strong>{variants[modalProduit.id][modalVariantIndex].couleur}</strong></p>
                  <div className="modal-couleur-cercles">
                    {variants[modalProduit.id].map((v, i) => {
                      const colorName = v.couleur.toLowerCase().replace(/[\s_]+/g, '-');
                      const isStandardColor = ['blanc', 'noir', 'rouge'].includes(colorName);
                      return (
                        <button
                          key={i}
                          className={`cercle-couleur couleur-${colorName} ${i === modalVariantIndex ? 'active' : ''}`}
                          onClick={() => setModalVariantIndex(i)}
                          title={v.couleur}
                          style={!isStandardColor ? { backgroundImage: `url(${v.image_url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
                        ></button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                className="modal-btn-panier"
                onClick={() => ajouterAuPanier(modalProduit, variants[modalProduit.id]?.[modalVariantIndex]?.couleur)}
              >
                <i className="bi bi-cart"></i> {t('boutique.add_to_cart')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}