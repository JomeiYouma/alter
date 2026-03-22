import { useState, useEffect } from "react";
import logo from "../assets/img/logo-trans-white.png";
import './css/Navbar.css';

// ⚠️  Ajoute dans ton index.html (dans <head>) :
// <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet" />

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
      <div className="nav-left">
        <a href="/"><img src={logo} alt="Logo" className="logo-img" /></a>
      </div>

      <div className="nav-center">
        <div className="nav-links">
          <a href="/">L'EXPOSITION</a>
          <a href="/informations">INFORMATIONS</a>
          <a href="/boutique">BOUTIQUE</a>
          <span className="nav-lang">FR &gt;</span>
        </div>
      </div>

      <div className="nav-actions">
        <a href="/reservation" className="btn-reserve">BILLETERIE</a>
        <a href="/profil" className="nav-icon"><i className="bi bi-person-circle"></i></a>
        <a href="/panier" className="nav-icon panier-icon">
          <i className="bi bi-bag"></i>
          {panierCount > 0 && <span className="panier-badge">{panierCount}</span>}
        </a>
      </div>
    </nav>
  );
}