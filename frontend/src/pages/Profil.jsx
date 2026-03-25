import { useState, useEffect } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Profil.css';
import { API_BASE_URL, APP_ORIGIN } from '../config/api';

const API = API_BASE_URL;

export default function Profil() {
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

  const email = localStorage.getItem("email") || "—";
  const role = localStorage.getItem("role") || "user";
  const token = localStorage.getItem("token");

  useEffect(() => {
    document.title = "Profil - ALTER";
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
      setError("Impossible de charger le profil");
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
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setSuccess("Profil mis à jour !");
      setEditMode(false);
      localStorage.setItem("nom", data.user.nom || "");
      localStorage.setItem("prenom", data.user.prenom || "");
      if (data.user.photo) localStorage.setItem("photo", data.user.photo);
      else localStorage.removeItem("photo");
    } catch {
      setError("Impossible de contacter le serveur");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError("Les mots de passe ne correspondent pas"); return; }
    if (password.length < 6) { setError("Minimum 6 caractères"); return; }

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
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setSuccess("Mot de passe mis à jour !");
      setPassword("");
      setConfirm("");
    } catch {
      setError("Impossible de contacter le serveur");
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer définitivement votre compte ALTER ? Cette action est irréversible et annulera toutes vos réservations en cours.")) return;
    
    try {
      const res = await fetch(`${API}/api/users/delete`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        handleLogout();
      } else {
        const data = await res.json();
        setError(data.error || "Erreur lors de la suppression du compte");
      }
    } catch {
      setError("Impossible de contacter le serveur");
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
            <p className="profil-nom">{nom && prenom ? `${prenom} ${nom}` : "—"}</p>
            <p className="profil-email">{email}</p>
            <span className={`profil-role ${role === 'admin' ? 'admin' : ''}`}>
              {role === 'admin' ? 'Administrateur' : 'Utilisateur'}
            </span>
            <nav className="profil-nav">
              <button className={activeTab === 'infos' ? 'active' : ''} onClick={() => { setActiveTab('infos'); setEditMode(false); setError(""); setSuccess(""); }}>
                <i className="bi bi-person"></i> Mon compte
              </button>
              {role !== 'admin' && (
                <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => { setActiveTab('reservations'); setError(""); setSuccess(""); }}>
                  <i className="bi bi-calendar3"></i> Mes réservations
                </button>
              )}
              <button className={activeTab === 'password' ? 'active' : ''} onClick={() => { setActiveTab('password'); setError(""); setSuccess(""); }}>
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
                <div className="profil-section-header">
                  <h2>Mon compte</h2>
                  {!editMode && (
                    <button className="btn-edit" onClick={() => setEditMode(true)}>
                      <i className="bi bi-pencil"></i> Modifier
                    </button>
                  )}
                </div>

                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}

                {!editMode ? (
                  <>
                    <div className="info-row">
                      <span className="info-label">Nom</span>
                      <span className="info-value">{nom || "—"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Prénom</span>
                      <span className="info-value">{prenom || "—"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Email</span>
                      <span className="info-value">{email}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Rôle</span>
                      <span className="info-value">{role === 'admin' ? 'Administrateur' : 'Utilisateur'}</span>
                    </div>
                    <div className="danger-zone" style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid var(--border-dark)' }}>
                      <h3 style={{ color: 'var(--color-red)', fontSize: '1.1rem', marginBottom: '8px' }}>Zone de danger</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', lineHeight: '1.4' }}>
                        La suppression de votre compte est définitive. Cette action effacera toutes vos données personnelles ainsi que vos réservations de billets.
                      </p>
                      <button className="btn-cancel" onClick={handleDeleteAccount}>
                        <i className="bi bi-trash"></i> Supprimer mon compte ALTER
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="edit-form">
                    <div className="form-group">
                      <label>Nom</label>
                      <input
                        type="text"
                        value={nom}
                        onChange={(e) => setNom(e.target.value.toUpperCase())}
                        placeholder="NOM"
                      />
                    </div>
                    <div className="form-group">
                      <label>Prénom</label>
                      <input
                        type="text"
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                        placeholder="Prénom"
                      />
                    </div>
                    <div className="form-group">
                      <label>Photo de profil</label>
                      <div className="photo-upload">
                        {photoPreview && (
                          <img src={photoPreview} alt="Aperçu" className="photo-preview" />
                        )}
                        <label className="btn-upload" htmlFor="photo-input">
                          <i className="bi bi-camera"></i> Changer la photo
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
                            <i className="bi bi-trash"></i> Supprimer
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="edit-actions">
                      <button className="btn-dark" onClick={() => { setEditMode(false); setError(""); setSuccess(""); }}>
                        Annuler
                      </button>
                      <button className="btn-save" onClick={handleUpdateProfil}>
                        Enregistrer
                      </button>
                    </div>
                  </div>
                )}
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
