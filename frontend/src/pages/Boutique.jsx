import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Boutique.css';

const API = "http://localhost/alter/backend/public";
const categories = ["TOUS LES PRODUITS", "AFFICHES", "VÊTEMENTS", "LIVRES", "ACCESSOIRES"];

export default function Boutique() {
  const [produits, setProduits] = useState([]);
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState("TOUS LES PRODUITS");

  useEffect(() => {
    fetch(`${API}/api/produits`)
      .then(res => res.json())
      .then(data => setProduits(data.produits || []))
      .catch(() => console.error("Erreur chargement produits"));
  }, []);

  const filtered = produits.filter(p => {
    const matchCat = categorie === "TOUS LES PRODUITS" || p.categorie === categorie;
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <>
      <Navbar />
      <main className="boutique-main">
        <div className="boutique-header">
          <h1><span className="red">LA</span>BOUTIQUE</h1>
          <div className="boutique-redline"></div>
          <p className="boutique-desc">Emportez un morceau de l'exposition ALTER avec vous. Découvrez notre sélection exclusive de produits dérivés inspirés par l'univers d'AKIRA.</p>
        </div>

        <div className="boutique-search">
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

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

        <div className="boutique-meta">
          <span>{filtered.length} produits trouvés</span>
          <button className="btn-panier-boutique">
            <i className="bi bi-bag"></i> PANIER (0)
          </button>
        </div>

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
                  <button className="boutique-add"><i className="bi bi-cart"></i></button>
                </div>
              </div>
            </div>
          ))}
        </div>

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