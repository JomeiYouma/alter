import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Admin.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function Admin() {
  const [activeTab, setActiveTab] = useState("stats");
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const currentEmail = localStorage.getItem("email");

  useEffect(() => {
    if (!token || role !== "admin") { window.location.href = "/"; return; }
    fetchReservations();
    fetchUsers();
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

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API}/api/users`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUsers(data.users);
    } catch { setError("Erreur chargement utilisateurs"); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Annuler cette réservation ?")) return;
    try {
      const res = await fetch(`${API}/api/reservations/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id })
      });
      if (res.ok) fetchReservations();
    } catch { setError("Erreur annulation"); }
  };

  const handleUpdateRole = async (id, newRole) => {
    setError(""); setSuccess("");
    try {
      const res = await fetch(`${API}/api/users/role`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id, role: newRole })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setSuccess("Rôle mis à jour !");
      fetchUsers();
    } catch { setError("Erreur mise à jour rôle"); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ? Cette action est irréversible.")) return;
    setError(""); setSuccess("");
    try {
      const res = await fetch(`${API}/api/users/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setSuccess("Utilisateur supprimé.");
      fetchUsers();
    } catch { setError("Erreur suppression"); }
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

          <div className="admin-sidebar">
            <h3 className="admin-sidebar-title">Back Office</h3>
            <nav className="admin-nav">
              <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => { setActiveTab('stats'); setError(""); setSuccess(""); }}>
                <i className="bi bi-bar-chart"></i> Statistiques
              </button>
              <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => { setActiveTab('reservations'); setError(""); setSuccess(""); }}>
                <i className="bi bi-calendar3"></i> Réservations
              </button>
              <button className={activeTab === 'users' ? 'active' : ''} onClick={() => { setActiveTab('users'); setError(""); setSuccess(""); }}>
                <i className="bi bi-people"></i> Utilisateurs
              </button>
            </nav>
          </div>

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
                <div className="stats-extra">
                  <div className="stat-card">
                    <i className="bi bi-person-check"></i>
                    <p className="stat-value">{users.length}</p>
                    <p className="stat-label">Utilisateurs inscrits</p>
                  </div>
                  <div className="stat-card">
                    <i className="bi bi-shield-check"></i>
                    <p className="stat-value">{users.filter(u => u.role === 'admin').length}</p>
                    <p className="stat-label">Administrateurs</p>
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
                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}
                {users.length === 0 ? (
                  <p className="empty">Aucun utilisateur.</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Nom</th>
                        <th>Email</th>
                        <th>Rôle</th>
                        <th>Inscription</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id} className={u.email === currentEmail ? 'current-user' : ''}>
                          <td>#{u.id}</td>
                          <td>{u.prenom && u.nom ? `${u.prenom} ${u.nom}` : "—"}</td>
                          <td>{u.email}</td>
                          <td>
                            <select
                              className="role-select"
                              value={u.role}
                              onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                              disabled={u.email === currentEmail}
                            >
                              <option value="user">Utilisateur</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td>{u.created_at ? new Date(u.created_at).toLocaleDateString('fr-FR') : "—"}</td>
                          <td>
                            {u.email !== currentEmail ? (
                              <button className="btn-delete" onClick={() => handleDeleteUser(u.id)}>
                                <i className="bi bi-trash"></i> Supprimer
                              </button>
                            ) : (
                              <span className="current-label">Vous</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
