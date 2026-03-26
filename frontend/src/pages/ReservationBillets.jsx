import { useState, useEffect, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/ReservationBillets.css';
import bannerImg from '../assets/img/banner.jpg';
import logoNoirFond from '../assets/img/logo-noirfond.png';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

const HORAIRES_DEFAUT = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { firstDay: firstDay === 0 ? 6 : firstDay - 1, daysInMonth };
}

function genNumeroBillet(date, index) {
  return `ALT-${date.replace(/-/g, "")}-${String(index).padStart(3, "0")}`;
}

export default function ReservationBillets() {
  const { t } = useTranslation();
  
  const MOIS = t('reservation_billets.months', { returnObjects: true });
  const JOURS = ["L", "M", "M", "J", "V", "S", "D"];
  
  const TYPES_BILLETS = [
    { type: "PLEIN_TARIF", label: t('reservation_billets.full_price'), prix: 15.00 },
    { type: "MOINS_18", label: t('reservation_billets.under_18'), prix: 0.00 },
    { type: "DIX_HUIT_VINGTCINQ", label: t('reservation_billets.eighteen_25'), prix: 0.00 },
    { type: "HANDICAP", label: t('reservation_billets.disability'), prix: 0.00 },
  ];
  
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

  // â”€â”€ Fetch disponibilitÃ©s quand une date est choisie â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
        console.warn("DisponibilitÃ©s non chargÃ©es :", err.message);
        const fallback = {};
        HORAIRES_DEFAUT.forEach(h => {
          fallback[h] = { heure: h, capacite: 45, reservees: 0, disponibles: 45, complet: false };
        });
        setDispos(fallback);
        setDisposChargees(false);
        setErrorDispos(t('reservation_billets.dispo_unavailable'));
      })
      .finally(() => setLoadingDispos(false));
  }, [selectedDate, formatDate]);

  // â”€â”€ Navigation calendrier â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

  // â”€â”€ SÃ©lection horaire â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleSelectTime = (h) => {
    const d = dispos[h];
    if (loadingDispos || !d || d.complet) return;
    setSelectedTime(h);
  };

  // â”€â”€ Compteur billets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
      setError(t('reservation_billets.error_select_date')); return false;
    }
    if (!selectedDate) {
      setError(t('reservation_billets.error_select_date')); return false;
    }
    if (totalBillets === 0) {
      setError(t('reservation_billets.error_select_tickets')); return false;
    }
    if (disposChargees && placesRestantes !== null && totalBillets > placesRestantes) {
      setError(`${t('reservation_billets.error_select_tickets')} ${placesRestantes} ${t('reservation_billets.last_notice')}.`); return false;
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

  // â”€â”€ Helpers UI â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const getSlotClass = (h) => {
    if (loadingDispos) return "disabled";
    const d = dispos[h];
    if (!d) return "disabled";
    if (d.complet) return "complet";
    if (disposChargees && d.disponibles <= 5) return "quasi-complet";
    return "";
  };

  const getSlotLabel = (h) => {
    if (loadingDispos) return "â€¦";
    const d = dispos[h];
    if (!d) return "â€” places";
    if (d.complet) return "Complet";
    if (!disposChargees) return `${d.capacite} places`;
    return `${d.disponibles} place${d.disponibles > 1 ? "s" : ""}`;
  };

  // Les horaires affichÃ©s par dÃ©faut (sans date sÃ©lectionnÃ©e) = slots vides
  const horairesAffiches = Object.keys(dispos).length > 0
    ? Object.keys(dispos)
    : HORAIRES_DEFAUT;

  // Un crÃ©neau est sÃ©lectionnable uniquement si une date est choisie et le slot disponible
  const slotSelectionnable = (h) => {
    if (!selectedDate) return false;
    if (Object.keys(dispos).length === 0) return false;
    const d = dispos[h];
    return d && !d.complet && !loadingDispos;
  };

  return (
    <>
      <Helmet>
        <title>{t('reservation_billets.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="billets-main">

        <h1 className="billets-title">{t('reservation_billets.title')}</h1>
        <p className="billets-subtitle">{t('reservation_billets.subtitle')}</p>

        {/* â”€â”€ BanniÃ¨re â”€â”€ */}
        <div className="billets-banner" style={{ backgroundImage: `url(${bannerImg})` }}>
          <div className="billets-banner-text">
            <h2>ALTER</h2>
            <p><i className="bi bi-geo-alt-fill"></i> Paris, France</p>
          </div>
        </div>

        {/* â”€â”€ Rappel des tarifs â”€â”€ */}
        <div className="billets-tarifs-intro">
          <span className="tarifs-intro-label">{t('reservation_billets.pricing_title')}:</span>
          {TYPES_BILLETS.map((ticket, i) => (
            <span key={ticket.type} className="tarifs-intro-item">
              {ticket.label} â€” <strong>{ticket.prix === 0 ? t('reservation_billets.free_price') : `${ticket.prix.toFixed(2)} â‚¬`}</strong>
              {i < TYPES_BILLETS.length - 1 && <span className="tarifs-sep"> Â· </span>}
            </span>
          ))}
          <span className="tarifs-note">{t('reservation_billets.proof_required')}</span>
        </div>

        {/* â•â• Ã‰tape 1 : Horaire + Date dans un seul bloc â•â• */}
        <div className="billets-step" aria-current={!selectedTime ? "step" : undefined}>
          <div className="billets-step-header">
            <span className="billets-step-num">1</span>
            <h2>{t('reservation_billets.step1_title')}</h2>
          </div>

          <div className="billets-section">

            {/* â”€â”€ Sous-Ã©tape A : Calendrier â”€â”€ */}
            <div className="billets-substep">
              <h3 className="billets-substep-title">
                <span className="billets-substep-num">A</span>
                {t('reservation_billets.step1_desc')}
              </h3>
              <p className="billets-section-sub">{t('reservation_billets.step1_desc')}</p>

              <div className="calendar">
                <div className="calendar-header">
                  <button onClick={prevMonth}>&#8249;</button>
                  <span>{MOIS[month]} {year}</span>
                  <button onClick={nextMonth}>&#8250;</button>
                </div>
                <div className="calendar-grid">
                  {JOURS.map((d, i) => (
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

            {/* â”€â”€ SÃ©parateur â”€â”€ */}
            <div className="billets-substep-divider" />

            {/* â”€â”€ Sous-Ã©tape B : Horaires â€” bloquÃ©s si pas de date â”€â”€ */}
            <div className={`billets-substep ${!selectedDate ? "billets-substep--locked" : ""}`}>
              <h3 className="billets-substep-title">
                <span className="billets-substep-num">B</span>
                {t('reservation_billets.choose_date')}
                {!selectedDate && <span className="billets-substep-lock-hint">â€” {t('reservation_billets.step1_desc')}</span>}
              </h3>
              <p className="billets-section-sub">
                {selectedDate
                  ? `${t('reservation_billets.availability_for')} ${selectedDate} ${MOIS[month].toLowerCase()} ${year}`
                  : t('reservation_billets.slots_after_date')}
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
                            <span className="horaire-urgence">{t('reservation_billets.nearly_full')}</span>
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

        {/* â•â• Ã‰tape 2 : SÃ©lection billets â•â• */}
        {selectedDate && selectedTime && (
          <div className="billets-step" aria-current={selectedTime ? "step" : undefined}>
            <div className="billets-step-header">
              <span className="billets-step-num">2</span>
              <h2>{t('reservation_billets.step2_title')}</h2>
            </div>
            <div className="billets-section">
              {placesRestantes !== null && disposChargees && (
                <div className="places-jauge" style={{ marginBottom: "16px" }}>
                  <span>
                    {placesRestantes} {t('reservation_billets.step2_desc')}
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
                {TYPES_BILLETS.map(ticket => (
                  <div key={ticket.type} className="billet-type-row">
                    <div className="billet-type-info">
                      <span className="billet-type-label">{ticket.label}</span>
                      <span className="billet-type-prix">
                        {ticket.prix === 0 ? t('reservation_billets.free') : `${ticket.prix.toFixed(2)} â‚¬`}
                      </span>
                    </div>
                    <div className="places-counter">
                      <button
                        onClick={() => handleSetQte(ticket.type, -1)}
                        disabled={qteBillets[ticket.type] === 0}
                      >âˆ’</button>
                      <span>{qteBillets[ticket.type]}</span>
                      <button
                        onClick={() => handleSetQte(ticket.type, +1)}
                        disabled={
                          disposChargees && placesRestantes !== null && totalBillets >= placesRestantes
                        }
                      >+</button>
                    </div>
                  </div>
                ))}

                <div className="finaliser-recap">
                  <div className="recap-row">
                    <span>{t('reservation_billets.recap_date')}</span>
                    <span>
                      {selectedDate} {MOIS[month].toLowerCase()} {year} {t('reservation_billets.recap_at')} {selectedTime}
                    </span>
                  </div>
                  <div className="recap-row">
                    <span>{t('reservation_billets.recap_tickets')}</span>
                    <span>{totalBillets}</span>
                  </div>
                  <div className="recap-row total">
                    <span>{t('reservation_billets.recap_total')}</span>
                    <span>{totalPrix === 0 ? t('reservation_billets.free_price_recap') : `${totalPrix.toFixed(2)} â‚¬`}</span>
                  </div>
                </div>

                {error && <p className="error">{error}</p>}

                <button
                  className="btn-panier"
                  onClick={handleAjouterPanier}
                  disabled={totalBillets === 0}
                >
                  <i className="bi bi-bag"></i> {t('reservation_billets.add_cart')}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* â”€â”€ Modal confirmation â”€â”€ */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="modal-close-icon" onClick={() => setShowModal(false)} aria-label={t('reservation_billets.modal_close')} title={t('reservation_billets.modal_close')}>âœ•</button>
            <div className="modal-content">
              <div className="modal-img">
                <img src={logoNoirFond} alt="ALTER" />
              </div>
              <div className="modal-text">
                <h3>{t('panier.articles')}</h3>
                <p className="modal-expo">ALTER â€” {totalBillets} {t('reservation_billets.selected')}</p>
                <p className="modal-expo" style={{ fontSize: "0.8rem", color: "#555" }}>
                  {selectedDate} {MOIS[month].toLowerCase()} {year} {t('reservation_billets.recap_at')} {selectedTime}
                </p>
                <div className="modal-actions">
                  <button className="btn-dark" onClick={() => setShowModal(false)}>
                    {t('panier.continue')}
                  </button>
                  <button className="btn-green" onClick={() => window.location.href = "/panier"}>
                    {t('panier.view_cart')}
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
