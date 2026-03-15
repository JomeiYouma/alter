import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Confirmation.css';

export default function Confirmation() {
  const panier = JSON.parse(localStorage.getItem("panier") || "[]");
  const commande = {
    numero: `2026${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
    date: new Date().toLocaleDateString('fr-FR'),
    montant: "0,00 €"
  };

  // Vider le panier après confirmation
  const handleRetour = () => {
    localStorage.removeItem("panier");
    window.dispatchEvent(new Event("panierUpdated"));
    window.location.href = "/";
  };

  return (
    <>
      <Navbar />
      <main className="confirmation-main">
        <div className="confirmation-box">
          <h2>Votre commande a été validée</h2>

          {panier.map((item, i) => (
            <div key={i} className="confirmation-row">
              <div className="confirmation-produit">
                <div className="confirmation-img"></div>
                <div className="confirmation-details">
                  <p className="confirmation-nom">{item.nom}</p>
                  <p className="confirmation-tarif">Gratuit -18 ans</p>
                  <p className="confirmation-prix">0,00€</p>
                  <p className="confirmation-date">{item.date}</p>
                  <p className="confirmation-time">{item.time}</p>
                  <button className="btn-telecharger">Télécharger le billet</button>
                </div>
              </div>

              <div className="confirmation-infos">
                <h4>INFORMATIONS SUR VOTRE ACHAT</h4>
                <div className="infos-row"><span>Commande :</span><span>{commande.numero}</span></div>
                <div className="infos-row"><span>Du :</span><span>{commande.date}</span></div>
                <div className="infos-row"><span>Montant :</span><span>{commande.montant}</span></div>
              </div>
            </div>
          ))}

          <button className="btn-dark" onClick={handleRetour}>Retour</button>
        </div>
      </main>
      <Footer />
    </>
  );
}