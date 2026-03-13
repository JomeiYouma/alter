import React, { useState } from 'react';
import { login, register } from '../services/auth';
import { useNavigate } from 'react-router-dom';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (isLogin) {
        await login(email, password);
        navigate('/'); // Redirection vers l'accueil ou le compte
      } else {
        await register(email, password);
        setIsLogin(true); // Bascule sur la connexion après inscription
        alert('Inscription réussie, vous pouvez vous connecter.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Une erreur est survenue');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div style={{ padding: '40px', backgroundColor: '#1a1a1a', borderRadius: '10px', width: '400px', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--accent-color)' }}>
          {isLogin ? 'Connexion' : 'Inscription'}
        </h2>
        
        {error && <p style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>{error}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="email" 
            placeholder="Adresse email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{ padding: '10px', borderRadius: '5px', border: '1px solid #333', background: '#222', color: 'white' }}
          />
          <input 
            type="password" 
            placeholder="Mot de passe" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ padding: '10px', borderRadius: '5px', border: '1px solid #333', background: '#222', color: 'white' }}
          />
          <button type="submit" style={{ padding: '10px', backgroundColor: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            {isLogin ? 'Se Connecter' : 'S\'inscrire'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', cursor: 'pointer', opacity: 0.8, textDecoration: 'underline' }} onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "Pas encore de compte ? M'inscrire" : 'Déjà un compte ? Se Connecter'}
        </p>
      </div>
    </div>
  );
}
