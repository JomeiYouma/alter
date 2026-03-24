import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/img/logo.png";
import logoDark from "../assets/img/logo-trans-white.png";
import "./css/Navbar.css";

/**
 * NavItem — lien avec brackets animés au hover et classe active.
 * Utilise react-router-dom <Link> pour la navigation SPA.
 */
const NavItem = ({ to, onClick, active, children }) => (
  <Link to={to} onClick={onClick} className={active ? "active" : ""}>
    <svg className="bracket tl" viewBox="0 0 16 16">
      <path d="M 1,15 L 1,5 L 5,1 L 15,1" />
    </svg>
    {children}
    <svg className="bracket br" viewBox="0 0 16 16">
      <path d="M 15,1 L 15,11 L 11,15 L 1,15" />
    </svg>
  </Link>
);

export default function Navbar() {
  const [panierCount, setPanierCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Ferme le menu mobile si la route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Ferme le menu mobile si on resize au-dessus du breakpoint burger
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Synchronise le compteur du panier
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

  // Sur la home, évite un rechargement inutile si déjà sur "/"
  const handleHomeClick = (e) => {
    if (location.pathname === "/") e.preventDefault();
    setMenuOpen(false);
  };

  const isHome = location.pathname === "/";
  const isJeu  = location.pathname === "/jeu";

  // Utilise le logo blanc sur les pages dark (home & jeu)
  const logoSrc = isHome || isJeu ? logoDark : logo;

  return (
    <nav className="auth-navbar">
      {/* ── Logo ── */}
      <Link to="/" onClick={handleHomeClick}>
        <img src={logoSrc} alt="Logo" className="logo-img" />
      </Link>

      {/* ── Liens desktop ── */}
      <div className="nav-links">
        <NavItem
          to="/"
          onClick={handleHomeClick}
          active={isHome}
        >
          L'EXPOSITION
        </NavItem>
        <NavItem to="/jeu" active={isJeu}>
          JEU
        </NavItem>
        <NavItem
          to="/informations"
          active={location.pathname === "/informations"}
        >
          INFORMATIONS
        </NavItem>
        <NavItem
          to="/boutique"
          active={location.pathname === "/boutique"}
        >
          BOUTIQUE
        </NavItem>
        <span className="nav-lang">FR &gt;</span>
      </div>

      {/* ── Actions desktop ── */}
      <div className="nav-actions">
        <Link to="/reservation/billets" className="btn-reserve">
          BILLETERIE
        </Link>
        <Link to="/profil" className="nav-icon">
          <i className="bi bi-person-circle"></i>
        </Link>
        <Link to="/panier" className="nav-icon panier-icon">
          <i className="bi bi-bag"></i>
          {panierCount > 0 && (
            <span className="panier-badge">{panierCount}</span>
          )}
        </Link>
      </div>

      {/* ── Burger (mobile) ── */}
      <button
        className={`nav-burger ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Menu"
        aria-expanded={menuOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* ── Menu mobile ── */}
      <div className={`nav-mobile ${menuOpen ? "open" : ""}`}>
        <NavItem to="/" active={isHome} onClick={handleHomeClick}>
          L'EXPOSITION
        </NavItem>
        <NavItem to="/jeu" active={isJeu} onClick={() => setMenuOpen(false)}>
          JEU
        </NavItem>
        <NavItem
          to="/informations"
          active={location.pathname === "/informations"}
          onClick={() => setMenuOpen(false)}
        >
          INFORMATIONS
        </NavItem>
        <NavItem
          to="/boutique"
          active={location.pathname === "/boutique"}
          onClick={() => setMenuOpen(false)}
        >
          BOUTIQUE
        </NavItem>
        <span className="nav-lang">FR &gt;</span>
        <Link
          to="/reservation"
          className="btn-reserve"
          onClick={() => setMenuOpen(false)}
        >
          RÉSERVER BILLETS
        </Link>
        <div className="nav-mobile-icons">
          <Link
            to="/profil"
            className="nav-icon"
            onClick={() => setMenuOpen(false)}
          >
            <i className="bi bi-person-circle"></i>
          </Link>
          <Link
            to="/panier"
            className="nav-icon panier-icon"
            onClick={() => setMenuOpen(false)}
          >
            <i className="bi bi-bag"></i>
            {panierCount > 0 && (
              <span className="panier-badge">{panierCount}</span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}