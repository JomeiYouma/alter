import { useState } from "react";
import './Auth.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const API = "http://localhost/alter/backend/public";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (password !== confirm) { setError("Les mots de passe ne correspondent pas"); return; }
    if (password.length < 6) { setError("Minimum 6 caractères"); return; }
    try {
      const res = await fetch(`${API}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur lors de l'inscription"); return; }
      setSuccess("Compte créé ! Redirection...");
      setTimeout(() => window.location.href = "/login", 2000);
    } catch {
      setError("Impossible de contacter le serveur");
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-container">
        <h2>Inscription</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input type="password" placeholder="Confirmer le mot de passe" value={confirm} onChange={(e) => setConfirmPassword(e.target.value)} />
          <button onClick={handleSubmit}>S'inscrire</button>
        </div>
        <p>Déjà un compte ? <a href="/login">Se connecter</a></p>
      </div>
      <Footer />
    </>
  );
}