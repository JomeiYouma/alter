import { useState, useEffect } from "react";
import logo from '../assets/logo.png';
import './css/Navbar.css';

export default function Navbar() {
  const [panierCount, setPanierCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      const panier = JSON.parse(localStorage.getItem("panier") || "[]");
      setPanierCount(panier.length);
    };
    updateCount();
    window.addEventListener("storage", updateCount);
    window.addEventListener("panierUpdated", updateCount);
    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("panierUpdated", updateCount);
    };
  }, []);

  return (
    <nav className="auth-navbar">
      <a href="/"><img src={logo} alt="Logo" className="logo-img" /></a>
      <div className="nav-links">
        <a href="/">L'EXPOSITION</a>
        <a href="/">GALERIE</a>
        <a href="/">INFORMATIONS</a>
        <a href="/boutique">BOUTIQUE</a>
        <span className="nav-lang">FR &gt;</span>
      </div>
      <div className="nav-actions">
        <a href="/reservation" className="btn-reserve">RÉSERVER BILLETS</a>
        <a href="/profil" className="nav-icon"><i className="bi bi-person-circle"></i></a>
        <a href="/panier" className="nav-icon panier-icon">
          <i className="bi bi-bag"></i>
          {panierCount > 0 && <span className="panier-badge">{panierCount}</span>}
        </a>
      </div>
    </nav>
  );
}
