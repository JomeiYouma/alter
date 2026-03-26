import { useEffect, useState } from "react";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import './css/Auth.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

export default function Login() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const role = localStorage.getItem("role") || "user";
    window.location.href = role === "admin" ? "/admin" : "/profil";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t)); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role ?? "user");
      localStorage.setItem("email", email);
      if (data.nom) localStorage.setItem("nom", data.nom);
      if (data.prenom) localStorage.setItem("prenom", data.prenom);
      if (data.photo) localStorage.setItem("photo", data.photo);

      if (data.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/profil";
      }
    } catch {
      setError(t('auth.error_server'));
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('auth.title_doc_login')}</title>
      </Helmet>
      <Navbar />
      <div className="auth-container">

                {/* Glows dÃ©coratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>
        
        <h2>{t('auth.login_title')}</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          <input type="email" placeholder={t('auth.email')} value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder={t('auth.password')} value={password} onChange={(e) => setPassword(e.target.value)} />
          <a href="/mot-de-passe-oublie" className="forgot-password">{t('auth.forgot_password')}</a>
          <button onClick={handleSubmit}>{t('auth.login_button')}</button>
        </div>
        <p>{t('auth.no_account')} <a href="/register">{t('auth.register_link')}</a></p>
      </div>
      <Footer />
    </>
  );
}
