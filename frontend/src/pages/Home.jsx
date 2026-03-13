import React from 'react';
import MotorcycleScene from '../components/3d/MotorcycleScene';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      {/* Intégration de la scène 3D en arrière-plan */}
      <MotorcycleScene />

      {/* Interface Utilisateur superposée */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
        <h1 style={{ fontSize: '4rem', textShadow: '0 0 20px rgba(230,57,70,0.8)' }}>Akira</h1>
        <p style={{ fontSize: '1.2rem', marginTop: '10px', backgroundColor: 'rgba(0,0,0,0.5)', padding: '10px 20px', borderRadius: '5px' }}>
          Comment décrire une société en observant sa technologie
        </p>

        <div style={{ marginTop: '40px', pointerEvents: 'auto', display: 'flex', gap: '20px' }}>
          <Link to="/booking" style={{ padding: '15px 30px', backgroundColor: 'var(--accent-color)', color: 'white', textDecoration: 'none', fontWeight: 'bold', borderRadius: '5px', textTransform: 'uppercase' }}>
            Réserver un Billet
          </Link>
          <Link to="/legal" style={{ padding: '15px 30px', border: '2px solid var(--text-color)', color: 'var(--text-color)', textDecoration: 'none', fontWeight: 'bold', borderRadius: '5px', textTransform: 'uppercase' }}>
            Mentions Légales
          </Link>
        </div>
      </div>
    </div>
  );
}
