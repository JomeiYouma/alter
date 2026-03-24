// ============================================================
// PAGE JEU — /jeu
// ============================================================

import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ShooterGame from '../components/shooter/ShooterGame';
import './css/Jeu.css';

export default function Jeu() {
  return (
    <div className="jeu-page">
      <Navbar />

      <main className="jeu-main">
        <div className="jeu-header">
          <p className="jeu-label">MINI-JEU INTERACTIF</p>
          <h1 className="jeu-title">Neo-Tokyo Rush</h1>
          <p className="jeu-description">
            Échappez aux bandits et aux forces de répression à travers les rues de Neo-Tokyo.
          </p>
        </div>

        <div className="jeu-canvas-wrap">
          <ShooterGame width={900} height={540} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
