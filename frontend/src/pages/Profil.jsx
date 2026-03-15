import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Profil.css';

const API = "http://localhost/alter/backend/public";

export default function Profil() {
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [activeTab, setActiveTab] = useState("infos");

  const email = localStorage.getItem("email") || "—";
  const role = localStorage.getItem("role") || "user";
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { window.location.href = "/login"; return; }
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const res = await fetch(`${API}/api/reservations`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setReservations(data.reservations);
    } catch {
      setError("Impossible de charger les réservations");
    }
  };

  const handleCancelReservation = async (id) => {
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
    } catch {
      setError("Erreur lors de l'annulation");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError("Les mots de passe ne correspondent pas"); return; }
    if (password.length < 6) { setError("Minimum 6 caractères"); return; }
    setSuccess("Fonctionnalité à connecter au backend !");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    window.location.href = "/login";
  };

  return (
    <>
      <Navbar />
      <main className="profil-main">
        <div className="profil-container">

          {/* Sidebar */}
          <div className="profil-sidebar">
            <div className="profil-avatar">
              <i className="bi bi-person-circle"></i>
            </div>
            <p className="profil-email">{email}</p>
            <span className={`profil-role ${role === 'admin' ? 'admin' : ''}`}>
              {role === 'admin' ? 'Administrateur' : 'Utilisateur'}
            </span>
            <nav className="profil-nav">
              <button className={activeTab === 'infos' ? 'active' : ''} onClick={() => setActiveTab('infos')}>
                <i className="bi bi-person"></i> Mon compte
              </button>
              {role !== 'admin' && (
                <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => setActiveTab('reservations')}>
                  <i className="bi bi-calendar3"></i> Mes réservations
                </button>
              )}
              <button className={activeTab === 'password' ? 'active' : ''} onClick={() => setActiveTab('password')}>
                <i className="bi bi-lock"></i> Mot de passe
              </button>
            </nav>
            {role === 'admin' && (
              <button className="btn-admin" onClick={() => window.location.href = '/admin'}>
                <i className="bi bi-gear"></i> Back Office
              </button>
            )}
            <button className="btn-logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i> Déconnexion
            </button>
          </div>

          {/* Contenu */}
          <div className="profil-content">

            {/* Infos */}
            {activeTab === 'infos' && (
              <div className="profil-section">
                <h2>Mon compte</h2>
                <div className="info-row">
                  <span className="info-label">Email</span>
                  <span className="info-value">{email}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Rôle</span>
                  <span className="info-value">{role === 'admin' ? 'Administrateur' : 'Utilisateur'}</span>
                </div>
              </div>
            )}

            {/* Réservations */}
            {activeTab === 'reservations' && (
              <div className="profil-section">
                <h2>Mes réservations</h2>
                {error && <p className="error">{error}</p>}
                {reservations.length === 0 ? (
                  <p className="empty">Aucune réservation trouvée.</p>
                ) : (
                  <table className="resa-table">
                    <thead>
                      <tr>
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
                              <button className="btn-cancel" onClick={() => handleCancelReservation(r.id)}>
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

            {/* Mot de passe */}
            {activeTab === 'password' && (
              <div className="profil-section">
                <h2>Changer le mot de passe</h2>
                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}
                <input
                  type="password"
                  placeholder="Nouveau mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Confirmer le mot de passe"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
                <button className="btn-save" onClick={handleChangePassword}>
                  Enregistrer
                </button>
              </div>
            )}

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}