import { useState } from "react";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './css/Auth.css';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function ForgotPassword() {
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
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setSuccess("Si cet email existe, un lien de réinitialisation a été envoyé !");
    } catch {
      setError("Impossible de contacter le serveur");
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-container">
        <h2>Mot de passe oublié</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <p style={{ fontSize: '0.9rem', color: '#555' }}>
            Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
          </p>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={handleSubmit}>Envoyer le lien</button>
        </div>
        <p>Retour à la <a href="/login">connexion</a></p>
      </div>
      <Footer />
    </>
  );
}
