import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Auth.css';
import { API_BASE_URL } from '../config/api';
import { translateError } from '../utils/translateError';

const API = API_BASE_URL;

export default function ResetPassword() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError(t('auth.error_passwords_match')); return; }
    if (password.length < 6) { setError(t('auth.error_min_password')); return; }

    try {
      const res = await fetch(`${API}/api/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(translateError(data.error, t)); return; }
      setSuccess(t('auth.success_reset'));
      setTimeout(() => window.location.href = "/login", 2000);
    } catch {
      setError(t('auth.error_server'));
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('auth.title_doc_reset')}</title>
      </Helmet>
      <Navbar />
      <div className="auth-container">
        <h2>{t('auth.reset_title')}</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <input
            type="password"
            placeholder={t('auth.new_password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder={t('auth.confirm_password')}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <button onClick={handleSubmit}>{t('auth.reset_button')}</button>
        </div>
        <p>{t('auth.back_to_login')} la <a href="/login">{t('auth.login_link')}</a></p>
      </div>
      <Footer />
    </>
  );
}
