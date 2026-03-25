import { useEffect, useState } from "react";
import './css/Auth.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function Register() {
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
    if (password !== confirm) { setError("Les mots de passe ne correspondent pas"); return; }
    if (password.length < 6) { setError("Minimum 6 caractères"); return; }
    if (!nom || !prenom) { setError("Nom et prénom requis"); return; }

    try {
      const res = await fetch(`${API}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, nom: nom.toUpperCase(), prenom }),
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

                {/* Glows décoratifs */}
        <div className="glow glow-top-left"></div>
        <div className="glow glow-bottom-right"></div>

        
        <h2>Inscription</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <div className="auth-row">
            <input
              type="text"
              placeholder="Nom"
              value={nom}
              onChange={(e) => setNom(e.target.value.toUpperCase())}
            />
            <input
              type="text"
              placeholder="Prénom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
            />
          </div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder="Confirmer le mot de passe"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <button onClick={handleSubmit}>S'inscrire</button>
        </div>
        <p>Déjà un compte ? <a href="/login">Se connecter</a></p>
      </div>
      <Footer />
    </>
  );
}
