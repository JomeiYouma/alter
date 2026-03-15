import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';

const API = "http://localhost/alter/backend/public";

export default function Admin() {
  const [activeTab, setActiveTab] = useState("stats");
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  useEffect(() => {
    if (!token || role !== "admin") { window.location.href = "/"; return; }
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const res = await fetch(`${API}/api/reservations`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setReservations(data.reservations);
    } catch { setError("Erreur chargement réservations"); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Annuler cette réservation ?")) return;
    try {
      const res = await fetch(`${API}/api/reservations/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) fetchReservations();
    } catch { setError("Erreur annulation"); }
  };

  const totalResas = reservations.length;
  const resasActives = reservations.filter(r => !r.annulation).length;
  const resasAnnulees = reservations.filter(r => r.annulation).length;
  const totalPlaces = reservations.filter(r => !r.annulation).reduce((acc, r) => acc + r.places, 0);

  return (
    <>
      <Navbar />
      <main className="admin-main">
        <div className="admin-container">

          {/* Sidebar */}
          <div className="admin-sidebar">
            <h3 className="admin-sidebar-title">Back Office</h3>
            <nav className="admin-nav">
              <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => setActiveTab('stats')}>
                <i className="bi bi-bar-chart"></i> Statistiques
              </button>
              <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => setActiveTab('reservations')}>
                <i className="bi bi-calendar3"></i> Réservations
              </button>
              <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>
                <i className="bi bi-people"></i> Utilisateurs
              </button>
            </nav>
          </div>

          {/* Contenu */}
          <div className="admin-content">

            {/* Stats */}
            {activeTab === 'stats' && (
              <div className="admin-section">
                <h2>Statistiques</h2>
                <div className="stats-grid">
                  <div className="stat-card">
                    <i className="bi bi-calendar-check"></i>
                    <p className="stat-value">{totalResas}</p>
                    <p className="stat-label">Total réservations</p>
                  </div>
                  <div className="stat-card green">
                    <i className="bi bi-check-circle"></i>
                    <p className="stat-value">{resasActives}</p>
                    <p className="stat-label">Réservations actives</p>
                  </div>
                  <div className="stat-card red">
                    <i className="bi bi-x-circle"></i>
                    <p className="stat-value">{resasAnnulees}</p>
                    <p className="stat-label">Annulations</p>
                  </div>
                  <div className="stat-card blue">
                    <i className="bi bi-people"></i>
                    <p className="stat-value">{totalPlaces}</p>
                    <p className="stat-label">Places réservées</p>
                  </div>
                </div>
              </div>
            )}

            {/* Réservations */}
            {activeTab === 'reservations' && (
              <div className="admin-section">
                <h2>Toutes les réservations</h2>
                {error && <p className="error">{error}</p>}
                {reservations.length === 0 ? (
                  <p className="empty">Aucune réservation.</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Email</th>
                        <th>Date</th>
                        <th>Heure</th>
                        <th>Places</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map(r => (
                        <tr key={r.id} className={r.annulation ? 'cancelled' : ''}>
                          <td>#{r.id}</td>
                          <td>{r.user_email}</td>
                          <td>{r.reservation_date}</td>
                          <td>{r.reservation_time}</td>
                          <td>{r.places}</td>
                          <td>
                            <span className={`status ${r.annulation ? 'annule' : 'actif'}`}>
                              {r.annulation ? 'Annulé' : 'Actif'}
                            </span>
                          </td>
                          <td>
                            {!r.annulation && (
                              <button className="btn-cancel" onClick={() => handleCancel(r.id)}>
                                Annuler
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Utilisateurs */}
            {activeTab === 'users' && (
              <div className="admin-section">
                <h2>Utilisateurs</h2>
                <p className="empty">La gestion des utilisateurs nécessite une route backend dédiée.<br/>
                À connecter avec <code>GET /api/users</code></p>
              </div>
            )}

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}