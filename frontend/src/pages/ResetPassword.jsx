import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Auth.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError("Les mots de passe ne correspondent pas"); return; }
    if (password.length < 6) { setError("Minimum 6 caractères"); return; }

    try {
      const res = await fetch(`${API}/api/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setSuccess("Mot de passe mis à jour ! Redirection...");
      setTimeout(() => window.location.href = "/login", 2000);
    } catch {
      setError("Impossible de contacter le serveur");
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-container">
        <h2>Nouveau mot de passe</h2>
        <div className="auth-box">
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
          <button onClick={handleSubmit}>Réinitialiser</button>
        </div>
        <p>Retour à la <a href="/login">connexion</a></p>
      </div>
      <Footer />
    </>
  );
}