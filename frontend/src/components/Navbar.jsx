import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from '../assets/logo.png';
import './css/Navbar.css';

export default function Navbar() {
  const [panierCount, setPanierCount] = useState(0);
  const location = useLocation();

  const handleHomeClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
    }
  };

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
      <Link to="/" onClick={handleHomeClick}>
        <img src={logo} alt="Logo" className="logo-img" />
      </Link>
      <div className="nav-links">
        <Link to="/" onClick={handleHomeClick}>L'EXPOSITION</Link>
        <Link to="/jeu">JEU</Link>
        <Link to="/" onClick={handleHomeClick}>INFORMATIONS</Link>
        <Link to="/boutique">BOUTIQUE</Link>
        <span className="nav-lang">FR &gt;</span>
      </div>
      <div className="nav-actions">
        <Link to="/reservation" className="btn-reserve">RÉSERVER BILLETS</Link>
        <Link to="/profil" className="nav-icon"><i className="bi bi-person-circle"></i></Link>
        <Link to="/panier" className="nav-icon panier-icon">
          <i className="bi bi-bag"></i>
          {panierCount > 0 && <span className="panier-badge">{panierCount}</span>}
        </Link>
      </div>
    </nav>
  );
}
