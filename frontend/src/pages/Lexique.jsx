import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Lexique() {
  useEffect(() => {
    document.title = "Lexique - ALTER";
  }, []);

  return (
    <>
      <Navbar />
      <main className="dark-page" style={{ padding: '120px 5% 60px', minHeight: '80vh' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '20px', color: 'var(--color-red)' }}>Lexique de l'Exposition</h1>
          <p style={{ marginBottom: '40px', color: 'var(--text-secondary)' }}>
            Ce lexique regroupe les termes techniques et sectoriels liés à l'univers d'Akira et à l'exposition ALTER.
          </p>

          <dl>
            <dt style={{ fontWeight: 'bold', color: 'var(--text-light)', fontSize: '1.2rem', marginBottom: '8px' }}>Cyberpunk</dt>
            <dd style={{ color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.6' }}>Sous-genre de la science-fiction mettant en scène une société technologiquement avancée (cybernétique, intelligence artificielle) mais socialement dégradée ou dystopique.</dd>

            <dt style={{ fontWeight: 'bold', color: 'var(--text-light)', fontSize: '1.2rem', marginBottom: '8px' }}>Néo-Tokyo</dt>
            <dd style={{ color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.6' }}>Mégapole dystopique fictive, reconstruite après la destruction de Tokyo lors de la Troisième Guerre mondiale, servant de décor principal à l'œuvre Akira.</dd>

            <dt style={{ fontWeight: 'bold', color: 'var(--text-light)', fontSize: '1.2rem', marginBottom: '8px' }}>Bosozoku</dt>
            <dd style={{ color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.6' }}>Terme japonais désignant les gangs de motards impliqués dans des actes de rébellion et de délinquance, dont s'inspirent les personnages comme Kaneda ou Tetsuo.</dd>

            <dt style={{ fontWeight: 'bold', color: 'var(--text-light)', fontSize: '1.2rem', marginBottom: '8px' }}>Cartel</dt>
            <dd style={{ color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.6' }}>Dans le cadre de l'exposition ALTER, un cartel désigne un panneau explicatif accompagnant une étape spécifique du parcours immersif.</dd>
          </dl>
        </div>
      </main>
      <Footer />
    </>
  );
}
