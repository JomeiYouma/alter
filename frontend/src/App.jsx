import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';
import Home from './pages/Home';
import Legal from './pages/Legal';
import Login from './pages/Login';
import Register from './pages/Register';
import Reservation from './pages/Reservation';
import ReservationBillets from './pages/ReservationBillets';
import Panier from './pages/Panier';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Confirmation from './pages/Confirmation';
import Profil from './pages/Profil';
import Boutique from './pages/Boutique';
import Admin from './pages/Admin';
import Paiement from './pages/Paiement';
import Informations from './pages/Informations';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/reservation/billets" element={<ReservationBillets />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/panier" element={<Panier />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/boutique" element={<Boutique />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/paiement" element={<Paiement />} />
        <Route path="/informations" element={<Informations />} />
      </Routes>
    </Router>
  );
}

export default App;