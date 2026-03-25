import { useState, useEffect, useCallback } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/ReservationBillets.css';
import bannerImg from '../assets/img/banner.jpg';
import logoNoirFond from '../assets/img/logo-noirfond.png';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

const HORAIRES_DEFAUT = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

const TYPES_BILLETS = [
  { type: "PLEIN_TARIF", label: "Plein tarif", prix: 15.00 },
  { type: "MOINS_18", label: "Tarif -18 ans", prix: 0.00 },
  { type: "DIX_HUIT_VINGTCINQ", label: "18–25 ans", prix: 0.00 },
  { type: "HANDICAP", label: "Tarif handicap", prix: 0.00 },
];

function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { firstDay: firstDay === 0 ? 6 : firstDay - 1, daysInMonth };
}

const MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet",
  "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

function genNumeroBillet(date, index) {
  return `ALT-${date.replace(/-/g, "")}-${String(index).padStart(3, "0")}`;
}

export default function ReservationBillets() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const [dispos, setDispos] = useState({});
  const [loadingDispos, setLoadingDispos] = useState(false);
  const [errorDispos, setErrorDispos] = useState("");
  const [disposChargees, setDisposChargees] = useState(false);

  const [qteBillets, setQteBillets] = useState(
    Object.fromEntries(TYPES_BILLETS.map(t => [t.type, 0]))
  );

  useEffect(() => {
    document.title = "Réservation - ALTER";
  }, []);

  const { firstDay, daysInMonth } = getMonthDays(year, month);

  const totalBillets = Object.values(qteBillets).reduce((a, b) => a + b, 0);
  const totalPrix = TYPES_BILLETS.reduce(
    (sum, t) => sum + t.prix * (qteBillets[t.type] || 0), 0
  );

  const formatDate = useCallback((d) => {
    if (!d) return "";
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }, [year, month]);

  const dispoSelectionnee = selectedTime ? (dispos[selectedTime] ?? null) : null;
  const placesRestantes = dispoSelectionnee?.disponibles ?? null;

  // ── Fetch disponibilités quand une date est choisie ───────────────────────
  useEffect(() => {
    if (!selectedDate) {
      setDispos({});
      setDisposChargees(false);
      return;
    }
    const date = formatDate(selectedDate);
    setLoadingDispos(true);
    setErrorDispos("");
    setDisposChargees(false);
    setQteBillets(Object.fromEntries(TYPES_BILLETS.map(t => [t.type, 0])));

    fetch(`${API_BASE}/api/disponibilites?date=${date}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => {
        const map = {};
        data.forEach(c => { map[c.heure] = c; });
        setDispos(map);
        setDisposChargees(true);
      })
      .catch((err) => {
        console.warn("Disponibilités non chargées :", err.message);
        const fallback = {};
        HORAIRES_DEFAUT.forEach(h => {
          fallback[h] = { heure: h, capacite: 45, reservees: 0, disponibles: 45, complet: false };
        });
        setDispos(fallback);
        setDisposChargees(false);
        setErrorDispos("Disponibilités en temps réel indisponibles — affichage indicatif.");
      })
      .finally(() => setLoadingDispos(false));
  }, [selectedDate, formatDate]);

  // ── Navigation calendrier ─────────────────────────────────────────────────
  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
    setSelectedTime(null);
    setDispos({});
    setDisposChargees(false);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
    setSelectedTime(null);
    setDispos({});
    setDisposChargees(false);
  };

  // ── Sélection horaire ────────────────────────────────────────────────────
  const handleSelectTime = (h) => {
    const d = dispos[h];
    if (loadingDispos || !d || d.complet) return;
    setSelectedTime(h);
  };

  // ── Compteur billets ──────────────────────────────────────────────────────
  const handleSetQte = (type, delta) => {
    setQteBillets(prev => {
      const next = Math.max(0, Math.min(10, (prev[type] || 0) + delta));
      const newTotal = Object.entries(prev).reduce(
        (s, [k, v]) => s + (k === type ? next : v), 0
      );
      if (disposChargees && placesRestantes !== null && newTotal > placesRestantes) return prev;
      return { ...prev, [type]: next };
    });
  };

  const buildBillets = () => {
    const date = formatDate(selectedDate);
    return TYPES_BILLETS
      .filter(t => qteBillets[t.type] > 0)
      .flatMap((t, ti) =>
        Array.from({ length: qteBillets[t.type] }, (_, i) => ({
          type_billet: t.type,
          prix_unitaire: t.prix,
          numero_billet: genNumeroBillet(date, ti * 10 + i + 1),
        }))
      );
  };

  const validate = () => {
    if (!selectedTime) {
      setError("Veuillez choisir un créneau horaire."); return false;
    }
    if (!selectedDate) {
      setError("Veuillez choisir une date."); return false;
    }
    if (totalBillets === 0) {
      setError("Veuillez sélectionner au moins un billet."); return false;
    }
    if (disposChargees && placesRestantes !== null && totalBillets > placesRestantes) {
      setError(`Il ne reste que ${placesRestantes} place(s) sur ce créneau.`); return false;
    }
    setError(""); return true;
  };

  const pushToPanier = () => ({
    id: Date.now(),
    type: 'billet',
    nom: "ALTER",
    date: formatDate(selectedDate),
    time: selectedTime,
    places: totalBillets,
    billets: buildBillets(),
    prix: totalPrix,
  });

  const handleAjouterPanier = () => {
    if (!validate()) return;
    const panier = JSON.parse(localStorage.getItem("panier") || "[]");
    panier.push(pushToPanier());
    localStorage.setItem("panier", JSON.stringify(panier));
    window.dispatchEvent(new Event("panierUpdated"));
    setShowModal(true);
  };

  // ── Helpers UI ────────────────────────────────────────────────────────────
  const getSlotClass = (h) => {
    if (loadingDispos) return "disabled";
    const d = dispos[h];
    if (!d) return "disabled";
    if (d.complet) return "complet";
    if (disposChargees && d.disponibles <= 5) return "quasi-complet";
    return "";
  };

  const getSlotLabel = (h) => {
    if (loadingDispos) return "…";
    const d = dispos[h];
    if (!d) return "— places";
    if (d.complet) return "Complet";
    if (!disposChargees) return `${d.capacite} places`;
    return `${d.disponibles} place${d.disponibles > 1 ? "s" : ""}`;
  };

  // Les horaires affichés par défaut (sans date sélectionnée) = slots vides
  const horairesAffiches = Object.keys(dispos).length > 0
    ? Object.keys(dispos)
    : HORAIRES_DEFAUT;

  // Un créneau est sélectionnable uniquement si une date est choisie et le slot disponible
  const slotSelectionnable = (h) => {
    if (!selectedDate) return false;
    if (Object.keys(dispos).length === 0) return false;
    const d = dispos[h];
    return d && !d.complet && !loadingDispos;
  };

  return (
    <>
      <Navbar />
      <main className="billets-main">

        <h1 className="billets-title">Réservation Exposition</h1>
        <p className="billets-subtitle">Sélectionnez votre date, votre horaire et vos billets</p>

        {/* ── Bannière ── */}
        <div className="billets-banner" style={{ backgroundImage: `url(${bannerImg})` }}>
          <div className="billets-banner-text">
            <h2>ALTER</h2>
            <p><i className="bi bi-geo-alt-fill"></i> Paris, France</p>
          </div>
        </div>

        {/* ── Rappel des tarifs ── */}
        <div className="billets-tarifs-intro">
          <span className="tarifs-intro-label">Tarifs :</span>
          {TYPES_BILLETS.map((t, i) => (
            <span key={t.type} className="tarifs-intro-item">
              {t.label} — <strong>{t.prix === 0 ? "Gratuit" : `${t.prix.toFixed(2)} €`}</strong>
              {i < TYPES_BILLETS.length - 1 && <span className="tarifs-sep"> · </span>}
            </span>
          ))}
          <span className="tarifs-note">* Justificatif demandé sur place pour les tarifs réduits</span>
        </div>

        {/* ══ Étape 1 : Horaire + Date dans un seul bloc ══ */}
        <div className="billets-step" aria-current={!selectedTime ? "step" : undefined}>
          <div className="billets-step-header">
            <span className="billets-step-num">1</span>
            <h2>Choisissez votre créneau</h2>
          </div>

          <div className="billets-section">

            {/* ── Sous-étape A : Calendrier ── */}
            <div className="billets-substep">
              <h3 className="billets-substep-title">
                <span className="billets-substep-num">A</span>
                Choisissez une date
              </h3>
              <p className="billets-section-sub">Sélectionnez le jour de votre visite</p>

              <div className="calendar">
                <div className="calendar-header">
                  <button onClick={prevMonth}>&#8249;</button>
                  <span>{MOIS[month]} {year}</span>
                  <button onClick={nextMonth}>&#8250;</button>
                </div>
                <div className="calendar-grid">
                  {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                    <div key={i} className="calendar-day-label">{d}</div>
                  ))}
                  {Array(firstDay).fill(null).map((_, i) => <div key={`e-${i}`} />)}
                  {Array(daysInMonth).fill(null).map((_, i) => {
                    const day = i + 1;
                    const isPast = new Date(year, month, day) <
                      new Date(today.getFullYear(), today.getMonth(), today.getDate());
                    return (
                      <div
                        key={day}
                        className={`calendar-day ${isPast ? "past" : ""} ${selectedDate === day ? "selected" : ""}`}
                        onClick={() => { if (!isPast) setSelectedDate(day); }}
                        style={!isPast ? { cursor: "pointer" } : { textDecoration: "line-through" }}
                        aria-disabled={isPast ? "true" : undefined}
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ── Séparateur ── */}
            <div className="billets-substep-divider" />

            {/* ── Sous-étape B : Horaires — bloqués si pas de date ── */}
            <div className={`billets-substep ${!selectedDate ? "billets-substep--locked" : ""}`}>
              <h3 className="billets-substep-title">
                <span className="billets-substep-num">B</span>
                Choisissez un horaire
                {!selectedDate && <span className="billets-substep-lock-hint">— choisissez d'abord une date</span>}
              </h3>
              <p className="billets-section-sub">
                {selectedDate
                  ? `Disponibilités pour le ${selectedDate} ${MOIS[month].toLowerCase()} ${year}`
                  : "Les créneaux s'afficheront après sélection d'une date"}
              </p>

              {errorDispos && (
                <p className="error" style={{ fontSize: "12px", opacity: 0.7, marginBottom: "12px" }}>
                  {errorDispos}
                </p>
              )}

              <div className="horaires-grid">
                {horairesAffiches.map(h => {
                  const isSelected = selectedTime === h;
                  const isBlocked = !selectedDate || (Object.keys(dispos).length > 0 && !slotSelectionnable(h));
                  return (
                    <div
                      key={h}
                      className={`horaire-slot ${selectedDate && Object.keys(dispos).length > 0 ? getSlotClass(h) : ""} ${isSelected ? "selected" : ""}`}
                      onClick={() => selectedDate && slotSelectionnable(h) && setSelectedTime(h)}
                      style={!isBlocked ? { cursor: "pointer" } : {}}
                    >
                      <span className="horaire-time">{h}</span>
                      {selectedDate && Object.keys(dispos).length > 0 && (
                        <>
                          <span className="horaire-places">{getSlotLabel(h)}</span>
                          {disposChargees && dispos[h]?.disponibles > 0 && dispos[h]?.disponibles <= 5 && (
                            <span className="horaire-urgence">Presque complet !</span>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* ══ Étape 2 : Sélection billets ══ */}
        {selectedDate && selectedTime && (
          <div className="billets-step" aria-current={selectedTime ? "step" : undefined}>
            <div className="billets-step-header">
              <span className="billets-step-num">2</span>
              <h2>Sélectionnez vos billets</h2>
            </div>
            <div className="billets-section">
              {placesRestantes !== null && disposChargees && (
                <div className="places-jauge" style={{ marginBottom: "16px" }}>
                  <span>
                    {placesRestantes} place{placesRestantes > 1 ? "s" : ""} disponible{placesRestantes > 1 ? "s" : ""}
                  </span>
                  <div className="jauge-bar">
                    <div
                      className="jauge-fill"
                      style={{
                        width: `${Math.min(100, ((dispoSelectionnee.capacite - placesRestantes) / dispoSelectionnee.capacite) * 100)}%`
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="finaliser-box">
                {TYPES_BILLETS.map(t => (
                  <div key={t.type} className="billet-type-row">
                    <div className="billet-type-info">
                      <span className="billet-type-label">{t.label}</span>
                      <span className="billet-type-prix">
                        {t.prix === 0 ? "Gratuit" : `${t.prix.toFixed(2)} €`}
                      </span>
                    </div>
                    <div className="places-counter">
                      <button
                        onClick={() => handleSetQte(t.type, -1)}
                        disabled={qteBillets[t.type] === 0}
                      >−</button>
                      <span>{qteBillets[t.type]}</span>
                      <button
                        onClick={() => handleSetQte(t.type, +1)}
                        disabled={
                          disposChargees && placesRestantes !== null && totalBillets >= placesRestantes
                        }
                      >+</button>
                    </div>
                  </div>
                ))}

                <div className="finaliser-recap">
                  <div className="recap-row">
                    <span>Date</span>
                    <span>
                      {selectedDate} {MOIS[month].toLowerCase()} {year} à {selectedTime}
                    </span>
                  </div>
                  <div className="recap-row">
                    <span>Nombre de billets</span>
                    <span>{totalBillets}</span>
                  </div>
                  <div className="recap-row total">
                    <span>Total</span>
                    <span>{totalPrix === 0 ? "0,00 €" : `${totalPrix.toFixed(2)} €`}</span>
                  </div>
                </div>

                {error && <p className="error">{error}</p>}

                <button
                  className="btn-panier"
                  onClick={handleAjouterPanier}
                  disabled={totalBillets === 0}
                >
                  <i className="bi bi-bag"></i> Ajouter au panier
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ── Modal confirmation ── */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="modal-close-icon" onClick={() => setShowModal(false)} aria-label="Fermer la fenêtre" title="Fermer">✕</button>
            <div className="modal-content">
              <div className="modal-img">
                <img src={logoNoirFond} alt="ALTER" />
              </div>
              <div className="modal-text">
                <h3>Ajouté au panier</h3>
                <p className="modal-expo">ALTER — {totalBillets} billet{totalBillets > 1 ? "s" : ""}</p>
                <p className="modal-expo" style={{ fontSize: "0.8rem", color: "#555" }}>
                  {selectedDate} {MOIS[month].toLowerCase()} {year} à {selectedTime}
                </p>
                <div className="modal-actions">
                  <button className="btn-dark" onClick={() => setShowModal(false)}>
                    Continuer mes achats
                  </button>
                  <button className="btn-green" onClick={() => window.location.href = "/panier"}>
                    Voir mon panier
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