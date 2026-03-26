import { useEffect, useState } from "react";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import './css/Auth.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

export default function Register() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const role = localStorage.getItem("role") || "user";
    window.location.href = role === "admin" ? "/admin" : "/profil";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError(t('auth.error_passwords_match')); return; }
    if (password.length < 6) { setError(t('auth.error_min_password')); return; }
    if (!nom || !prenom) { setError(t('auth.error_required_fields')); return; }

    try {
      const res = await fetch(`${API}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, nom: nom.toUpperCase(), prenom }),
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t)); return; }
      setSuccess(t('auth.success_account'));
      setTimeout(() => window.location.href = "/login", 2000);
    } catch {
      setError(t('auth.error_server'));
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('auth.title_doc_register')}</title>
      </Helmet>
      <Navbar />
      <div className="auth-container">

                {/* Glows dÃ©coratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        
        <h2>{t('auth.register_title')}</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <div className="auth-row">
            <input
              type="text"
              placeholder={t('auth.lastname')}
              value={nom}
              onChange={(e) => setNom(e.target.value.toUpperCase())}
            />
            <input
              type="text"
              placeholder={t('auth.firstname')}
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
            />
          </div>
          <input
            type="email"
            placeholder={t('auth.email')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder={t('auth.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder={t('auth.confirm_password')}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <button onClick={handleSubmit}>{t('auth.register_button')}</button>
        </div>
        <p>{t('auth.have_account')} <a href="/login">{t('auth.login_link')}</a></p>
      </div>
      <Footer />
    </>
  );
}
