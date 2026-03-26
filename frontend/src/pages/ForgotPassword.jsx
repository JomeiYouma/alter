import { useState } from "react";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Auth.css';
import { API_BASE_URL } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      const res = await fetch(`${API}/api/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t)); return; }
      setSuccess(t('auth.forgot_success'));
    } catch {
      setError(t('auth.error_server'));
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('auth.title_doc_forgot')}</title>
      </Helmet>
      <Navbar />
      <div className="auth-container">
        <h2>{t('auth.forgot_title')}</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <p style={{ fontSize: '0.9rem', color: '#555' }}>
            {t('auth.forgot_desc')}
          </p>
          <input
            type="email"
            placeholder={t('auth.email')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={handleSubmit}>{t('auth.forgot_button')}</button>
        </div>
        <p>{t('auth.back_to_login')} la <a href="/login">{t('auth.login_link')}</a></p>
      </div>
      <Footer />
    </>
  );
}
