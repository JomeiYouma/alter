import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from '../assets/img/logo.png';
import './css/Navbar.css';

const NavItem = ({ to, onClick, active, children }) => (
  <Link to={to} onClick={onClick} className={active ? 'active' : ''}>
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
        <NavItem to="/" onClick={handleHomeClick} active={location.pathname === '/'}>L'EXPOSITION</NavItem>
        <NavItem to="/jeu" active={location.pathname === '/jeu'}>JEU</NavItem>
        <NavItem to="/" onClick={handleHomeClick} active={location.pathname === '/'}>INFORMATIONS</NavItem>
        <NavItem to="/boutique" active={location.pathname === '/boutique'}>BOUTIQUE</NavItem>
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
