import { useState, useEffect } from "react";
import logo from "../assets/img/logo-trans-white.png";
import './css/Navbar.css';

export default function Navbar() {
  const [panierCount, setPanierCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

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

      {/* ── Liens desktop ── */}
      <div className="nav-center">
        <div className="nav-links">
          <a href="/">L'EXPOSITION</a>
          <a href="/informations">INFORMATIONS</a>
          <a href="/boutique">BOUTIQUE</a>
          <span className="nav-lang">FR &gt;</span>
        </div>
      </div>

      {/* ── Actions desktop ── */}
      <div className="nav-actions">
        <a href="/reservation/billets" className="btn-reserve">BILLETERIE</a>
        <a href="/profil" className="nav-icon"><i className="bi bi-person-circle"></i></a>
        <a href="/panier" className="nav-icon panier-icon">
          <i className="bi bi-bag"></i>
          {panierCount > 0 && <span className="panier-badge">{panierCount}</span>}
        </a>
      </div>

      {/* ── Burger mobile ── */}
      <button
        className={`nav-burger ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* ── Menu mobile ── */}
      <div className={`nav-mobile ${menuOpen ? 'open' : ''}`}>
        <a href="/" onClick={() => setMenuOpen(false)}>L'EXPOSITION</a>
        <a href="/informations" onClick={() => setMenuOpen(false)}>INFORMATIONS</a>
        <a href="/boutique" onClick={() => setMenuOpen(false)}>BOUTIQUE</a>
        <span className="nav-lang">FR &gt;</span>
        <a href="/reservation/billets" className="btn-reserve" onClick={() => setMenuOpen(false)}>BILLETERIE</a>
        <div className="nav-mobile-icons">
          <a href="/profil" className="nav-icon" onClick={() => setMenuOpen(false)}>
            <i className="bi bi-person-circle"></i>
          </a>
          <a href="/panier" className="nav-icon panier-icon" onClick={() => setMenuOpen(false)}>
            <i className="bi bi-bag"></i>
            {panierCount > 0 && <span className="panier-badge">{panierCount}</span>}
          </a>
        </div>
      </div>
    </nav>
  );
}