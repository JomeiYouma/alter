import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Boutique.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;
const categories = ["TOUS LES PRODUITS", "AFFICHES", "VÊTEMENTS", "LIVRES", "ACCESSOIRES"];

export default function Boutique() {
  const [produits, setProduits] = useState([]);
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState("TOUS LES PRODUITS");
  const [notification, setNotification] = useState(null);
  const [panierCount, setPanierCount] = useState(0);

  useEffect(() => {
    fetch(`${API}/api/produits`)
      .then(res => res.json())
      .then(data => setProduits(data.produits || []))
      .catch(() => console.error("Erreur chargement produits"));

    // Charger le count du panier
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    setPanierCount(panier.length);
  }, []);

  const filtered = produits.filter(p => {
    const matchCat = categorie === "TOUS LES PRODUITS" || p.categorie === categorie;
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // ========== AJOUTER AU PANIER ==========
  const ajouterAuPanier = (produit) => {
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");

    // Vérifier si le produit est déjà dans le panier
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
    setNotification(`"${produit.nom}" ajouté au panier !`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <>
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

        {/* Glows décoratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        {/* ========== HEADER ========== */}
        <div className="boutique-header">
          <h1><span className="red">LA </span>BOUTIQUE</h1>
          <div className="boutique-redline"></div>
          <p className="boutique-desc">Emportez un morceau de l'exposition ALTER avec vous. Découvrez notre sélection exclusive de produits dérivés inspirés par l'univers d'AKIRA.</p>
        </div>

        {/* ========== RECHERCHE ========== */}
        <div className="boutique-search">
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* ========== FILTRES ========== */}
        <div className="boutique-filters">
          <span className="filter-label"><i className="bi bi-funnel"></i> CATÉGORIES:</span>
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
          <span style={{ color: '#ffffff' }}>{filtered.length} produits trouvés</span>
          <button className="btn-panier-boutique" onClick={() => window.location.href = '/panier'}>
            <i className="bi bi-bag"></i> PANIER ({panierCount})
          </button>
        </div>

        {/* ========== GRILLE PRODUITS ========== */}
        <div className="boutique-grid">
          {filtered.map(produit => (
            <div key={produit.id} className="boutique-card">
              <div className="boutique-img"></div>
              <div className="boutique-info">
                <span className={`boutique-cat cat-${produit.categorie.toLowerCase().replace('ê', 'e').replace('î', 'i')}`}>
                  {produit.categorie}
                </span>
                <p className="boutique-nom">{produit.nom}</p>
                <div className="boutique-footer">
                  <p className="boutique-prix">{parseFloat(produit.prix).toFixed(2)}€</p>
                  <button className="boutique-add" onClick={() => ajouterAuPanier(produit)}>
                    <i className="bi bi-cart"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ========== INFOS BOUTIQUE ========== */}
        <div className="boutique-infos">
          <h4>INFORMATIONS BOUTIQUE</h4>
          <div className="boutique-infos-grid">
            <div>
              <p className="info-title">LIVRAISON</p>
              <p>Livraison gratuite dès 50€ d'achat. Expédition sous 2-3 jours ouvrés.</p>
            </div>
            <div>
              <p className="info-title">RETOURS</p>
              <p>Retours gratuits sous 30 jours. Satisfaction garantie.</p>
            </div>
            <div>
              <p className="info-title">PAIEMENT SÉCURISÉ</p>
              <p>Paiement 100% sécurisé par carte bancaire ou PayPal.</p>
            </div>
          </div>
        </div>

      </main>
      <Footer />
    </>
  );
}