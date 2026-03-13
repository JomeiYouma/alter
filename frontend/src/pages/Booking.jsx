import React, { useState, useEffect } from 'react';
import { createReservation, getReservations } from '../services/auth';
import { useNavigate } from 'react-router-dom';

export default function Booking() {
  const [places, setPlaces] = useState(1);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [reservations, setReservations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/auth'); // Sécurise la page
    } else {
      loadReservations();
    }
  }, [navigate]);

  const loadReservations = async () => {
    try {
      const res = await getReservations();
      setReservations(res.data.reservations || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    try {
      await createReservation({ places, date, time });
      setSuccess(true);
      loadReservations(); // Actualise la liste
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la réservation');
    }
  };

  // Génération des créneaux de 8h à 18h
  const hours = Array.from({ length: 11 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);

  return (
    <div style={{ padding: '50px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '30px' }}>Réserver pour Akira</h1>

      {success && <div style={{ padding: '15px', backgroundColor: 'rgba(0, 255, 0, 0.1)', color: 'lightgreen', marginBottom: '20px', borderRadius: '5px' }}>Réservation confirmée !</div>}
      {error && <div style={{ padding: '15px', backgroundColor: 'rgba(255, 0, 0, 0.1)', color: 'red', marginBottom: '20px', borderRadius: '5px' }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '15px', backgroundColor: '#1a1a1a', padding: '30px', borderRadius: '10px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Nombre de places (1-10) :</label>
          <input type="number" min="1" max="10" value={places} onChange={(e) => setPlaces(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '5px' }} />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Date (Exposition) :</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '5px' }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Heure de visite :</label>
          <select value={time} onChange={(e) => setTime(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '5px' }}>
            {hours.map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>

        <button type="submit" style={{ padding: '15px', backgroundColor: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
          Confirmer la Réservation
        </button>
      </form>

      {reservations.length > 0 && (
        <div style={{ marginTop: '50px' }}>
          <h2>Vos réservations</h2>
          <ul style={{ listStyleType: 'none', padding: 0, marginTop: '20px' }}>
            {reservations.map(res => (
              <li key={res.id} style={{ background: '#222', padding: '15px', marginBottom: '10px', borderRadius: '5px', borderLeft: `5px solid ${res.annulation ? 'red' : 'green'}` }}>
                <strong>Places:</strong> {res.places} | <strong>Date:</strong> {res.reservation_date} à {res.reservation_time}
                {res.annulation ? ' (Annulée)' : ' (Confirmée)'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
