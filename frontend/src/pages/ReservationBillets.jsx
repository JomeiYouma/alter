import { useState } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/ReservationBillets.css';

const HORAIRES = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { firstDay: firstDay === 0 ? 6 : firstDay - 1, daysInMonth };
}

const MOIS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

export default function ReservationBillets() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [places, setPlaces] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const { firstDay, daysInMonth } = getMonthDays(year, month);

  // ========== NAVIGATION MOIS ==========
  const prevMonth = () => {
    // Empêcher de revenir avant le mois actuel
    if (year === today.getFullYear() && month === today.getMonth()) return;
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDate(null); setSelectedTime(null);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDate(null); setSelectedTime(null);
  };

  const formatDate = (d) => {
    if (!d) return "";
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  // ========== AJOUTER AU PANIER ==========
  const handleAjouterPanier = () => {
    if (!selectedDate || !selectedTime) { setError("Veuillez choisir une date et un horaire"); return; }
    setError("");

    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    panier.push({
      id: Date.now(),
      nom: "ALTER",
      date: formatDate(selectedDate),
      time: selectedTime,
      places,
      prix: 0
    });
    localStorage.setItem("panier", JSON.stringify(panier));
    window.dispatchEvent(new Event("panierUpdated"));
    setShowModal(true);
  };

  // ========== CONTINUER ==========
  const handleContinuer = () => {
    if (!selectedDate || !selectedTime) { setError("Veuillez choisir une date et un horaire"); return; }
    
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    const dejaAjoute = panier.some(
      item => item.date === formatDate(selectedDate) && item.time === selectedTime
    );

    if (!dejaAjoute) {
      panier.push({
        id: Date.now(),
        nom: "ALTER",
        date: formatDate(selectedDate),
        time: selectedTime,
        places,
        prix: 0
      });
      localStorage.setItem("panier", JSON.stringify(panier));
      window.dispatchEvent(new Event("panierUpdated"));
    }

    window.location.href = "/panier";
  };

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  return (
    <>
      <Navbar />
      <main className="billets-main">
        <h1 className="billets-title">Réservation Exposition</h1>
        <p className="billets-subtitle">Sélectionnez votre date et horaire</p>

        {/* ========== BANNIÈRE ========== */}
        <div className="billets-banner">
          <div className="billets-banner-text">
            <h2>ALTER</h2>
            <p>📍 Paris, France</p>
          </div>
        </div>

        <div className="billets-grid">

          {/* ========== CALENDRIER ========== */}
          <div className="billets-section">
            <h3><i className="bi bi-calendar3"></i> Choisissez une date</h3>
            <p className="billets-section-sub">Sélectionnez le jour de votre visite</p>
            <div className="calendar">
              <div className="calendar-header">
                <button
                  onClick={prevMonth}
                  disabled={isCurrentMonth}
                  style={{ opacity: isCurrentMonth ? 0.3 : 1 }}
                >
                  &#8249;
                </button>
                <span>{MOIS[month]} {year}</span>
                <button onClick={nextMonth}>&#8250;</button>
              </div>
              <div className="calendar-grid">
                {["L","M","M","J","V","S","D"].map((d, i) => (
                  <div key={i} className="calendar-day-label">{d}</div>
                ))}
                {Array(firstDay).fill(null).map((_, i) => <div key={`e-${i}`} />)}
                {Array(daysInMonth).fill(null).map((_, i) => {
                  const day = i + 1;
                  const isPast = new Date(year, month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                  return (
                    <div
                      key={day}
                      className={`calendar-day ${isPast ? 'past' : ''} ${selectedDate === day ? 'selected' : ''}`}
                      onClick={() => !isPast && setSelectedDate(day)}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ========== CRÉNEAUX HORAIRES ========== */}
          <div className="billets-section">
            <h3><i className="bi bi-clock"></i> Créneaux horaires</h3>
            <p className="billets-section-sub">
              {selectedDate ? `Disponibilités pour le ${String(selectedDate).padStart(2,'0')}/${String(month+1).padStart(2,'0')}/${year}` : "Sélectionnez d'abord une date"}
            </p>
            <div className="horaires-grid">
              {HORAIRES.map((h) => (
                <div
                  key={h}
                  className={`horaire-slot ${selectedTime === h ? 'selected' : ''} ${!selectedDate ? 'disabled' : ''}`}
                  onClick={() => selectedDate && setSelectedTime(h)}
                >
                  <span className="horaire-time">{h}</span>
                  <span className="horaire-places">45 places</span>
                </div>
              ))}
            </div>
          </div>

          {/* ========== TARIF ========== */}
          <div className="billets-section">
            <h3><i className="bi bi-tag"></i> Tarif</h3>
            <div className="tarif-table">
              <div className="tarif-row"><span>Billet d'exposition Plein tarif</span><span>15,00 €</span></div>
              <div className="tarif-row"><span>Billet d'exposition tarif -18 ans</span><span>0,00 €</span></div>
              <div className="tarif-row"><span>Billet d'exposition 18-25 ans</span><span>0,00 €</span></div>
              <div className="tarif-row"><span>Billet d'exposition tarif handicap</span><span>0,00 €</span></div>
              <div className="tarif-row total"><span>Total</span><span>Gratuit</span></div>
            </div>
            <button
              className={`btn-continuer ${selectedDate && selectedTime ? 'active' : ''}`}
              onClick={handleContinuer}
              disabled={!selectedDate || !selectedTime}
            >
              Continuer
            </button>
          </div>

          {/* ========== FINALISER ========== */}
          <div className="billets-section">
            <h3><i className="bi bi-person"></i> Finaliser la réservation</h3>
            <div className="finaliser-box">
              <p className="finaliser-label">Nombre de billets</p>
              <div className="places-counter">
                <button onClick={() => setPlaces(p => Math.max(1, p - 1))}>−</button>
                <span>{places}</span>
                <button onClick={() => setPlaces(p => Math.min(10, p + 1))}>+</button>
              </div>
              <div className="finaliser-recap">
                <div className="recap-row"><span>Prix par billet</span><span>0,00 €</span></div>
                <div className="recap-row"><span>Nombre de billets</span><span>{places}</span></div>
                <div className="recap-row total"><span>Total</span><span>0,00 €</span></div>
              </div>
              {error && <p className="error">{error}</p>}
              <button className="btn-panier" onClick={handleAjouterPanier}>
                Ajouter au panier
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* ========== MODAL ========== */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-img"></div>
              <div className="modal-text">
                <h3>Achat ajouté</h3>
                <p className="modal-expo">ALTER</p>
                <div className="modal-actions">
                  <button className="btn-dark" onClick={() => setShowModal(false)}>
                    Continuer mes achats
                  </button>
                  <button className="btn-green" onClick={() => window.location.href = '/panier'}>
                    Valider mon panier
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}