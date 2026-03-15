import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Boutique.css';

const produits = [
  { id: 1, nom: "Tote bag AKIRA", prix: 0 },
  { id: 2, nom: "Stickers AKIRA", prix: 0 },
  { id: 3, nom: "Tickets personnalisés", prix: 0 },
  { id: 4, nom: "Mini moto", prix: 0 },
  { id: 5, nom: "Porte-clé AKIRA", prix: 0 },
  { id: 6, nom: "Tote bag AKIRA", prix: 0 },
];

export default function Boutique() {
  return (
    <>
      <Navbar />
      <main className="boutique-main">
        <h1 className="boutique-title">Boutique de l'exposition ALTER</h1>
        <div className="boutique-grid">
          {produits.map(produit => (
            <div key={produit.id} className="boutique-card">
              <div className="boutique-img"></div>
              <div className="boutique-info">
                <p className="boutique-nom">{produit.nom}</p>
                <p className="boutique-prix">{produit.prix}€</p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
