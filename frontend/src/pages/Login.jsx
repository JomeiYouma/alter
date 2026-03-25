import { useEffect, useState } from "react";
import './css/Auth.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config/api';

const API = API_BASE_URL;

export default function Login() {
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
      if (!res.ok) { setError(data.error || "Identifiants incorrects"); return; }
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
        
        <h2>Connexion</h2>
        <div className="auth-box">
          {error && <p className="error">{error}</p>}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
          <a href="/mot-de-passe-oublie" className="forgot-password">Mot de passe oublié ?</a>
          <button onClick={handleSubmit}>Se connecter</button>
        </div>
        <p>Pas de compte ? <a href="/register">S'inscrire</a></p>
      </div>
      <Footer />
    </>
  );
}
