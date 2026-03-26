import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Profil.css';
import { API_BASE_URL, APP_ORIGIN } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

export default function Profil() {
  const { t } = useTranslation();
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [activeTab, setActiveTab] = useState("infos");

  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const email = localStorage.getItem("email") || "â€”";
  const role = localStorage.getItem("role") || "user";
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { window.location.href = "/login"; return; }
    fetchProfil();
    fetchReservations();
  }, []);

  const fetchProfil = async () => {
    try {
      const res = await fetch(`${API}/api/profil`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setNom(data.user.nom || "");
        setPrenom(data.user.prenom || "");
        setPhotoPreview(data.user.photo ? `${APP_ORIGIN}${data.user.photo}` : null);
        if (data.user.nom) localStorage.setItem("nom", data.user.nom);
        if (data.user.prenom) localStorage.setItem("prenom", data.user.prenom);
        if (data.user.photo) localStorage.setItem("photo", data.user.photo);
      }
    } catch {
      setError(t('profil.error_loading_profile'));
    }
  };

  const fetchReservations = async () => {
    try {
      const res = await fetch(`${API}/api/reservations`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setReservations(data.reservations);
    } catch {
      setError(t('profil.error_loading_profile'));
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm(t('admin.confirm_cancel_reservation'))) return;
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
      setError(t('admin.error_cancel'));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfil = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    const formData = new FormData();
    if (nom) formData.append("nom", nom.toUpperCase());
    if (prenom) formData.append("prenom", prenom);
    if (photo) formData.append("photo", photo);
    if (!photoPreview && !photo) formData.append("remove_photo", "1");

    try {
      const res = await fetch(`${API}/api/profil/update`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t)); return; }
      setSuccess(t('profil.success_profile_updated'));
      setEditMode(false);
      localStorage.setItem("nom", data.user.nom || "");
      localStorage.setItem("prenom", data.user.prenom || "");
      if (data.user.photo) localStorage.setItem("photo", data.user.photo);
      else localStorage.removeItem("photo");
    } catch {
      setError(t('profil.error_server_contact'));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError(t('profil.error_passwords_match')); return; }
    if (password.length < 6) { setError(t('profil.error_min_password')); return; }

    try {
      const res = await fetch(`${API}/api/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t)); return; }
      setSuccess(t('profil.success_password_updated'));
      setPassword("");
      setConfirm("");
    } catch {
      setError(t('profil.error_server_contact'));
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(t('profil.confirm_delete_account'))) return;
    
    try {
      const res = await fetch(`${API}/api/users/delete`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        handleLogout();
      } else {
        const data = await res.json();
        setError(translateError(data.error, t));
      }
    } catch {
      setError(t('profil.error_server_contact'));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    localStorage.removeItem("nom");
    localStorage.removeItem("prenom");
    localStorage.removeItem("photo");
    window.location.href = "/login";
  };

  return (
    <>
      <Helmet>
        <title>{t('profil.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="profil-main">
        <div className="profil-container">

          {/* Sidebar */}
          <div className="profil-sidebar">
            <div className="profil-avatar-container">
              {photoPreview ? (
                <img src={photoPreview} alt="Photo de profil" className="profil-avatar-img" />
              ) : (
                <div className="profil-avatar">
                  <i className="bi bi-person-circle"></i>
                </div>
              )}
            </div>
            <p className="profil-nom">{nom && prenom ? `${prenom} ${nom}` : "â€”"}</p>
            <p className="profil-email">{email}</p>
            <span className={`profil-role ${role === 'admin' ? 'admin' : ''}`}>
              {role === 'admin' ? t('admin.admin') : t('admin.user')}
            </span>
            <nav className="profil-nav">
              <button className={activeTab === 'infos' ? 'active' : ''} onClick={() => { setActiveTab('infos'); setEditMode(false); setError(""); setSuccess(""); }}>
                <i className="bi bi-person"></i> {t('profil.my_account')}
              </button>
              {role !== 'admin' && (
                <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => { setActiveTab('reservations'); setError(""); setSuccess(""); }}>
                  <i className="bi bi-calendar3"></i> {t('profil.my_reservations')}
                </button>
              )}
              <button className={activeTab === 'password' ? 'active' : ''} onClick={() => { setActiveTab('password'); setError(""); setSuccess(""); }}>
                <i className="bi bi-lock"></i> {t('profil.change_password')}
              </button>
            </nav>
            {role === 'admin' && (
              <button className="btn-admin" onClick={() => window.location.href = '/admin'}>
                <i className="bi bi-gear"></i> {t('profil.back_office')}
              </button>
            )}
            <button className="btn-logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i> {t('profil.logout')}
            </button>
          </div>

          {/* Contenu */}
          <div className="profil-content">

            {/* Infos */}
            {activeTab === 'infos' && (
              <div className="profil-section">
                <div className="profil-section-header">
                  <h2>{t('profil.my_account_title')}</h2>
                  {!editMode && (
                    <button className="btn-edit" onClick={() => setEditMode(true)}>
                      <i className="bi bi-pencil"></i> {t('profil.modify')}
                    </button>
                  )}
                </div>

                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}

                {!editMode ? (
                  <>
                    <div className="info-row">
                      <span className="info-label">{t('profil.lastname')}</span>
                      <span className="info-value">{nom || "â€”"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">{t('profil.firstname')}</span>
                      <span className="info-value">{prenom || "â€”"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">{t('profil.email')}</span>
                      <span className="info-value">{email}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">{t('profil.role')}</span>
                      <span className="info-value">{role === 'admin' ? t('admin.admin') : t('admin.user')}</span>
                    </div>
                    <div className="danger-zone" style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid var(--border-dark)' }}>
                      <h3 style={{ color: 'var(--color-red)', fontSize: '1.1rem', marginBottom: '8px' }}>{t('profil.danger_zone')}</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', lineHeight: '1.4' }}>
                        {t('profil.delete_account_warning')}
                      </p>
                      <button className="btn-cancel" onClick={handleDeleteAccount}>
                        <i className="bi bi-trash"></i> {t('profil.delete_account')}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="edit-form">
                    <div className="form-group">
                      <label>{t('profil.lastname')}</label>
                      <input
                        type="text"
                        value={nom}
                        onChange={(e) => setNom(e.target.value.toUpperCase())}
                        placeholder={t('profil.lastname')}
                      />
                    </div>
                    <div className="form-group">
                      <label>{t('profil.firstname')}</label>
                      <input
                        type="text"
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                        placeholder={t('profil.firstname')}
                      />
                    </div>
                    <div className="form-group">
                      <label>{t('profil.firstname')}</label>
                      <div className="photo-upload">
                        {photoPreview && (
                          <img src={photoPreview} alt="AperÃ§u" className="photo-preview" />
                        )}
                        <label className="btn-upload" htmlFor="photo-input">
                          <i className="bi bi-camera"></i> {t('profil.modify')}
                        </label>
                        <input
                          id="photo-input"
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoChange}
                          style={{ display: 'none' }}
                        />
                        {photoPreview && (
                          <button className="btn-remove-photo" onClick={() => { setPhoto(null); setPhotoPreview(null); }}>
                            <i className="bi bi-trash"></i> {t('admin.delete')}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="edit-actions">
                      <button className="btn-dark" onClick={() => { setEditMode(false); setError(""); setSuccess(""); }}>
                        {t('profil.cancel')}
                      </button>
                      <button className="btn-save" onClick={handleUpdateProfil}>
                        {t('profil.save')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* RÃ©servations */}
            {activeTab === 'reservations' && (
              <div className="profil-section">
                <h2>{t('profil.my_reservations_title')}</h2>
                {error && <p className="error">{error}</p>}
                {reservations.length === 0 ? (
                  <p className="empty">{t('admin.no_reservations')}</p>
                ) : (
                  <table className="resa-table">
                    <thead>
                      <tr>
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
                              <button className="btn-cancel" onClick={() => handleCancelReservation(r.id)}>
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

            {/* Mot de passe */}
            {activeTab === 'password' && (
              <div className="profil-section">
                <h2>{t('profil.change_password_title')}</h2>
                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}
                <input
                  type="password"
                  placeholder={t('profil.new_password')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <input
                  type="password"
                  placeholder={t('profil.confirm_password')}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
                <button className="btn-save" onClick={handleChangePassword}>
                  {t('profil.save')}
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
