import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Reservation.css';

export default function Reservation() {
  return (
    <>
      <Navbar />
      <main className="resa-main">
        <h1 className="resa-title">Réservation Exposition</h1>

        <div className="resa-cards">
          <div className="resa-card">
            <div className="resa-card-img"></div>
            <div className="resa-card-body">
              <p className="resa-card-name">Exposition ALTER</p>
              <p className="resa-card-dates">Du JJ/MM/AA au JJ/MM/AA</p>
              <button className="resa-card-btn" onClick={() => window.location.href = '/reservation/billets'}>
                Acheter un billet
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
