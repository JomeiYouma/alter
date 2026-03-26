import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Admin.css';
import { API_BASE_URL } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

export default function Admin() {
  const { t } = useTranslation();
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
    } catch { setError(t('admin.error_loading_reservations')); }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API}/api/users`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUsers(data.users);
    } catch { setError(t('admin.error_loading_users')); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm(t('admin.confirm_cancel_reservation'))) return;
    try {
      const res = await fetch(`${API}/api/reservations/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id })
      });
      if (res.ok) fetchReservations();
    } catch { setError(t('admin.error_cancel')); }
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
      if (!res.ok) { setError(translateError(data.error, t) || t('admin.error_role_update')); return; }
      setSuccess(t('admin.success_role_updated'));
      fetchUsers();
    } catch { setError(t('admin.error_role_update')); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm(t('admin.confirm_delete_user'))) return;
    setError(""); setSuccess("");
    try {
      const res = await fetch(`${API}/api/users/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t) || t('admin.error_delete')); return; }
      setSuccess(t('admin.success_user_deleted'));
      fetchUsers();
    } catch { setError(t('admin.error_delete')); }
  };

  const totalResas = reservations.length;
  const resasActives = reservations.filter(r => !r.annulation).length;
  const resasAnnulees = reservations.filter(r => r.annulation).length;
  const totalPlaces = reservations.filter(r => !r.annulation).reduce((acc, r) => acc + r.places, 0);

  return (
    <>
      <Helmet>
        <title>{t('admin.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="admin-main">
        <div className="admin-container">

          <div className="admin-sidebar">
            <h3 className="admin-sidebar-title">{t('admin.title')}</h3>
            <nav className="admin-nav">
              <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => { setActiveTab('stats'); setError(""); setSuccess(""); }}>
                <i className="bi bi-bar-chart"></i> {t('admin.stats_nav')}
              </button>
              <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => { setActiveTab('reservations'); setError(""); setSuccess(""); }}>
                <i className="bi bi-calendar3"></i> {t('admin.reservations_nav')}
              </button>
              <button className={activeTab === 'users' ? 'active' : ''} onClick={() => { setActiveTab('users'); setError(""); setSuccess(""); }}>
                <i className="bi bi-people"></i> {t('admin.users_nav')}
              </button>
            </nav>
          </div>

          <div className="admin-content">

            {/* Stats */}
            {activeTab === 'stats' && (
              <div className="admin-section">
                <h2>{t('admin.stats_heading')}</h2>
                <div className="stats-grid">
                  <div className="stat-card">
                    <i className="bi bi-calendar-check"></i>
                    <p className="stat-value">{totalResas}</p>
                    <p className="stat-label">{t('admin.total_reservations')}</p>
                  </div>
                  <div className="stat-card green">
                    <i className="bi bi-check-circle"></i>
                    <p className="stat-value">{resasActives}</p>
                    <p className="stat-label">{t('admin.active_reservations')}</p>
                  </div>
                  <div className="stat-card red">
                    <i className="bi bi-x-circle"></i>
                    <p className="stat-value">{resasAnnulees}</p>
                    <p className="stat-label">{t('admin.cancellations')}</p>
                  </div>
                  <div className="stat-card blue">
                    <i className="bi bi-people"></i>
                    <p className="stat-value">{totalPlaces}</p>
                    <p className="stat-label">{t('admin.reserved_places')}</p>
                  </div>
                </div>
                <div className="stats-extra">
                  <div className="stat-card">
                    <i className="bi bi-person-check"></i>
                    <p className="stat-value">{users.length}</p>
                    <p className="stat-label">{t('admin.registered_users')}</p>
                  </div>
                  <div className="stat-card">
                    <i className="bi bi-shield-check"></i>
                    <p className="stat-value">{users.filter(u => u.role === 'admin').length}</p>
                    <p className="stat-label">{t('admin.admins')}</p>
                  </div>
                </div>
              </div>
            )}

            {/* RÃ©servations */}
            {activeTab === 'reservations' && (
              <div className="admin-section">
                <h2>{t('admin.all_reservations')}</h2>
                {error && <p className="error">{error}</p>}
                {reservations.length === 0 ? (
                  <p className="empty">{t('admin.no_reservations')}</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>{t('admin.id')}</th>
                        <th>{t('admin.email')}</th>
                        <th>{t('admin.date')}</th>
                        <th>{t('admin.time')}</th>
                        <th>{t('admin.places')}</th>
                        <th>{t('admin.status')}</th>
                        <th>{t('admin.action')}</th>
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
                              {r.annulation ? t('admin.cancelled') : t('admin.active')}
                            </span>
                          </td>
                          <td>
                            {!r.annulation && (
                              <button className="btn-cancel" onClick={() => handleCancel(r.id)}>
                                {t('admin.cancel')}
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
                <h2>{t('admin.all_users')}</h2>
                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}
                {users.length === 0 ? (
                  <p className="empty">{t('admin.no_users')}</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>{t('admin.id')}</th>
                        <th>{t('admin.name')}</th>
                        <th>{t('admin.email')}</th>
                        <th>{t('admin.role')}</th>
                        <th>{t('admin.registration')}</th>
                        <th>{t('admin.action')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id} className={u.email === currentEmail ? 'current-user' : ''}>
                          <td>#{u.id}</td>
                          <td>{u.prenom && u.nom ? `${u.prenom} ${u.nom}` : t('admin.empty_state')}</td>
                          <td>{u.email}</td>
                          <td>
                            <select
                              className="role-select"
                              value={u.role}
                              onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                              disabled={u.email === currentEmail}
                            >
                              <option value="user">{t('admin.user')}</option>
                              <option value="admin">{t('admin.admin')}</option>
                            </select>
                          </td>
                          <td>{u.created_at ? new Date(u.created_at).toLocaleDateString('fr-FR') : t('admin.empty_state')}</td>
                          <td>
                            {u.email !== currentEmail ? (
                              <button className="btn-delete" onClick={() => handleDeleteUser(u.id)}>
                                <i className="bi bi-trash"></i> {t('admin.delete')}
                              </button>
                            ) : (
                              <span className="current-label">{t('admin.you')}</span>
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
